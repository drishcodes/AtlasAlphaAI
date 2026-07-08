import mongoose from "mongoose";
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { validationResult } from "express-validator";
import { env } from "../config/env.js";
import { Report } from "../models/Report.js";
import { runInvestmentResearch } from "../ai/graphs/investmentResearchGraph.js";

const memory = new Map();

function pct(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? `${parsed.toFixed(1)}%` : "N/A";
}

function num(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed.toLocaleString() : "N/A";
}

function text(value, fallback = "N/A") {
  if (value === undefined || value === null || value === "") return fallback;
  return String(value);
}

function buildLocalFollowUpAnswer(report, question) {
  const state = report.state || {};
  const q = question.toLowerCase();
  const recommendation = text(report.recommendation, "Hold");
  const confidence = num(report.confidenceScore);
  const valuation = state.valuationAnalysis || {};
  const growth = state.growthAnalysis || {};
  const risk = state.riskAnalysis || {};
  const sentiment = state.sentiment || {};
  const technical = state.technicalIndicators || {};
  const profitability = state.profitabilityAnalysis || {};

  if (/why|recommend|decision|hold|invest|avoid/.test(q)) {
    return `## Why ${recommendation}

The agent rated **${report.company} as ${recommendation}** with **${confidence}% confidence** because the evidence is mixed rather than one-sided.

### Main Drivers
- **Growth:** revenue growth is ${pct(growth.revenueGrowth)} and EPS growth is ${pct(growth.epsGrowth)}.
- **Valuation:** PE is ${num(valuation.peRatio)}, PEG is ${num(valuation.pegRatio)}, and EV/EBITDA is ${num(valuation.evToEbitda)}.
- **Profitability:** gross margin is ${pct((profitability.grossMargin || 0) * 100)}, operating margin is ${pct((profitability.operatingMargin || 0) * 100)}, and ROE is ${pct((profitability.roe || 0) * 100)}.
- **Sentiment:** bullish ${sentiment.bullishPercent || 0}%, neutral ${sentiment.neutralPercent || 0}%, bearish ${sentiment.bearishPercent || 0}%.
- **Risk:** valuation risk is **${text(risk.valuationRisk)}**, market risk is **${text(risk.marketRisk)}**, and financial risk is **${text(risk.financialRisk)}**.

### Bottom Line
The recommendation is not a personal financial instruction. It means the current data supports watching or selectively owning the stock, but not treating it as a high-conviction buy without stronger valuation or catalyst support.`;
  }

  if (/p\/?e|pe ratio|valuation|expensive|cheap/.test(q)) {
    return `## Valuation Explanation

### Key Multiples
- **PE Ratio:** ${num(valuation.peRatio)}
- **PEG Ratio:** ${num(valuation.pegRatio)}
- **PB Ratio:** ${num(valuation.pbRatio)}
- **EV/EBITDA:** ${num(valuation.evToEbitda)}

### Interpretation
${valuation.verdict || "The valuation needs to be compared against growth durability, margins, balance-sheet quality, and industry peers."}

### How To Read PE
A high PE can be justified if earnings growth is durable. A low PE can still be risky if earnings quality is weak or the business is declining.`;
  }

  if (/risk|downside|bear|concern|threat/.test(q)) {
    return `## Risk Summary

### Highest Priority Risks
- **Business risk:** ${text(risk.businessRisk)}
- **Market risk:** ${text(risk.marketRisk)}
- **Financial risk:** ${text(risk.financialRisk)}
- **Liquidity risk:** ${text(risk.liquidityRisk)}
- **Legal risk:** ${text(risk.legalRisk)}
- **ESG risk:** ${text(risk.esgRisk)}

### What Matters Most
The biggest practical risks are valuation compression, weaker demand, competitive pressure, adverse regulation, and broad market volatility.`;
  }

  if (/technical|rsi|macd|support|resistance|momentum/.test(q)) {
    return `## Technical View

- **Momentum:** ${text(technical.momentum)}
- **RSI:** ${num(technical.rsi)}
- **MACD:** ${num(technical.macd)}
- **Support:** ${num(technical.support)}
- **Resistance:** ${num(technical.resistance)}
- **50-day moving average:** ${num(technical.movingAverage50)}
- **200-day moving average:** ${num(technical.movingAverage200)}

### Readout
Technical indicators are secondary to fundamentals here, but they help frame short-term entry risk and momentum quality.`;
  }

  return `## Follow-up Answer

For **${report.company}**, the saved recommendation is **${recommendation}** with **${confidence}% confidence**.

### Snapshot
- Revenue growth: ${pct(growth.revenueGrowth)}
- EPS growth: ${pct(growth.epsGrowth)}
- PE ratio: ${num(valuation.peRatio)}
- Bullish sentiment: ${sentiment.bullishPercent || 0}%
- Risk score: ${num(risk.riskScore)}

Ask about valuation, risks, technicals, sentiment, or why the recommendation was made for a more targeted answer.`;
}

function ensureValid(req) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error(errors.array()[0].msg);
    error.statusCode = 400;
    throw error;
  }
}

async function persistReport(state) {
  const payload = {
    company: state.company,
    ticker: state.ticker,
    recommendation: state.recommendation,
    confidenceScore: state.confidenceScore,
    reportMarkdown: state.reportMarkdown,
    sources: state.sources,
    tags: [state.companyProfile?.sector, state.companyProfile?.industry].filter(Boolean),
    state
  };

  if (mongoose.connection.readyState === 1) {
    const report = await Report.create(payload);
    return report.toObject();
  }

  const report = { ...payload, _id: `${Date.now()}`, createdAt: new Date().toISOString(), bookmarked: false };
  memory.set(report._id, report);
  return report;
}

export async function researchCompany(req, res) {
  ensureValid(req);
  const state = await runInvestmentResearch(req.body.company);
  const report = await persistReport(state);
  res.status(201).json({ success: true, report });
}

export async function compareCompanies(req, res) {
  ensureValid(req);
  const [leftState, rightState] = await Promise.all([runInvestmentResearch(req.body.left), runInvestmentResearch(req.body.right)]);
  const left = await persistReport(leftState);
  const right = await persistReport(rightState);
  res.status(201).json({ success: true, comparison: { left, right } });
}

export async function listReports(req, res) {
  if (mongoose.connection.readyState === 1) {
    const reports = await Report.find().sort({ createdAt: -1 }).limit(30).select("-state.reportMarkdown").lean();
    return res.json({ success: true, reports });
  }
  return res.json({ success: true, reports: [...memory.values()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });
}

export async function getReport(req, res) {
  const report =
    mongoose.connection.readyState === 1 ? await Report.findById(req.params.id).lean() : memory.get(req.params.id);
  if (!report) {
    const error = new Error("Report not found");
    error.statusCode = 404;
    throw error;
  }
  res.json({ success: true, report });
}

export async function toggleBookmark(req, res) {
  const report =
    mongoose.connection.readyState === 1
      ? await Report.findByIdAndUpdate(req.params.id, [{ $set: { bookmarked: { $not: "$bookmarked" } } }], { new: true }).lean()
      : memory.get(req.params.id);

  if (!report) {
    const error = new Error("Report not found");
    error.statusCode = 404;
    throw error;
  }

  if (mongoose.connection.readyState !== 1) {
    report.bookmarked = !report.bookmarked;
    memory.set(report._id, report);
  }

  res.json({ success: true, report });
}

export async function askFollowUp(req, res) {
  ensureValid(req);
  const report =
    mongoose.connection.readyState === 1 ? await Report.findById(req.body.reportId).lean() : memory.get(req.body.reportId);
  if (!report) {
    const error = new Error("Report not found");
    error.statusCode = 404;
    throw error;
  }

  const question = req.body.question;
  if (env.openAiKey) {
    try {
      const model = new ChatOpenAI({ model: env.openAiModel, apiKey: env.openAiKey, temperature: 0.2 });
      const response = await model.invoke([
        new SystemMessage("Answer follow-up investment research questions using the report context. Be concise, explain terms clearly, and do not provide personal financial advice."),
        new HumanMessage(`Report:\n${report.reportMarkdown}\n\nQuestion: ${question}`)
      ]);
      return res.json({ success: true, answer: response.content });
    } catch (error) {
      return res.json({
        success: true,
        answer: `${buildLocalFollowUpAnswer(report, question)}

---

_LLM provider note: the configured provider could not complete this follow-up right now (${error?.status || "provider error"}), so this answer was generated from the saved structured report data._`
      });
    }
  }

  const answer = buildLocalFollowUpAnswer(report, question);
  return res.json({ success: true, answer });
}
