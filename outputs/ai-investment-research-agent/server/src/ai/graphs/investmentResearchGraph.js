import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { companyResearchTool } from "../tools/companyResearchTool.js";
import { financialStatementTool } from "../tools/financialStatementTool.js";
import { stockPriceTool } from "../tools/stockPriceTool.js";
import { newsTool } from "../tools/newsTool.js";
import { webSearchTool } from "../tools/webSearchTool.js";
import {
  analystRatingTool,
  recommendationGeneratorTool,
  riskAnalysisTool,
  sentimentAnalysisTool
} from "../tools/analysisTools.js";
import { recommendationSystemPrompt } from "../prompts/recommendationPrompt.js";
import { env, disableOpenAi } from "../../config/env.js";
import { fetchAnalystRatings } from "../../services/financialApiService.js";

function reducer(_left, right) {
  return right;
}

export const ResearchState = Annotation.Root({
  company: Annotation({ reducer, default: () => "" }),
  ticker: Annotation({ reducer, default: () => "" }),
  companyProfile: Annotation({ reducer, default: () => ({}) }),
  financialStatements: Annotation({ reducer, default: () => ({}) }),
  balanceSheet: Annotation({ reducer, default: () => ({}) }),
  incomeStatement: Annotation({ reducer, default: () => ({}) }),
  cashFlow: Annotation({ reducer, default: () => ({}) }),
  financialRatios: Annotation({ reducer, default: () => ({}) }),
  stockPrice: Annotation({ reducer, default: () => ({}) }),
  earnings: Annotation({ reducer, default: () => [] }),
  news: Annotation({ reducer, default: () => [] }),
  sentiment: Annotation({ reducer, default: () => ({}) }),
  industryAnalysis: Annotation({ reducer, default: () => ({}) }),
  riskAnalysis: Annotation({ reducer, default: () => ({}) }),
  valuationAnalysis: Annotation({ reducer, default: () => ({}) }),
  growthAnalysis: Annotation({ reducer, default: () => ({}) }),
  profitabilityAnalysis: Annotation({ reducer, default: () => ({}) }),
  liquidityAnalysis: Annotation({ reducer, default: () => ({}) }),
  debtAnalysis: Annotation({ reducer, default: () => ({}) }),
  cashFlowAnalysis: Annotation({ reducer, default: () => ({}) }),
  technicalIndicators: Annotation({ reducer, default: () => ({}) }),
  analystRatings: Annotation({ reducer, default: () => ({}) }),
  insiderTrading: Annotation({ reducer, default: () => [] }),
  institutionalOwnership: Annotation({ reducer, default: () => ({}) }),
  secFilings: Annotation({ reducer, default: () => [] }),
  webResearch: Annotation({ reducer, default: () => [] }),
  competitivePosition: Annotation({ reducer, default: () => ({}) }),
  macroeconomicRisks: Annotation({ reducer, default: () => ({}) }),
  socialSentiment: Annotation({ reducer, default: () => ({}) }),
  recommendation: Annotation({ reducer, default: () => "" }),
  confidenceScore: Annotation({ reducer, default: () => 0 }),
  reportMarkdown: Annotation({ reducer, default: () => "" }),
  sources: Annotation({ reducer, default: () => [] }),
  errors: Annotation({ reducer: (left, right) => [...left, ...right], default: () => [] }),
  trace: Annotation({ reducer: (left, right) => [...left, ...right], default: () => [] })
});

function nodeTrace(name, startedAt, extra = {}) {
  return {
    trace: [
      {
        node: name,
        executionTimeMs: Date.now() - startedAt,
        output: extra,
        completedAt: new Date().toISOString()
      }
    ]
  };
}

function growthRate(latest, previous) {
  if (!previous) return 0;
  return ((latest - previous) / Math.abs(previous)) * 100;
}

function scoreBetween(value, min, max) {
  return Math.round(Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)));
}

function calculateFactorScores(state) {
  const annual = state.financialStatements.annual || [];
  const latest = annual.at(-1) || {};
  const previous = annual.at(-2) || {};
  const ratios = state.financialRatios || {};
  const price = state.stockPrice || {};
  const sentiment = state.sentiment || {};
  const riskScore = state.riskAnalysis.riskScore || 50;

  const revenueGrowth = growthRate(latest.revenue, previous.revenue);
  const epsGrowth = growthRate(latest.eps, previous.eps);

  return {
    fundamentals: Math.round((scoreBetween(ratios.currentRatio || 1, 0.7, 2.5) + scoreBetween((ratios.roe || 0) * 100, 2, 30)) / 2),
    growth: Math.round((scoreBetween(revenueGrowth, -10, 30) + scoreBetween(epsGrowth, -15, 35)) / 2),
    profitability: Math.round(
      (scoreBetween((ratios.grossMargin || 0) * 100, 10, 70) +
        scoreBetween((ratios.operatingMargin || 0) * 100, 2, 35) +
        scoreBetween((ratios.profitMargin || 0) * 100, 0, 30)) /
        3
    ),
    valuation: Math.round((100 - scoreBetween(ratios.peRatio || 25, 8, 60) + (100 - scoreBetween(ratios.evToEbitda || 18, 5, 45))) / 2),
    sentiment: Math.round((sentiment.bullishPercent || 35) * 0.8 + (sentiment.neutralPercent || 40) * 0.25),
    technical: price.momentum === "Positive" ? 70 : 45,
    risk: Math.max(0, 100 - riskScore)
  };
}

function buildAnalyses(state) {
  const annual = state.financialStatements.annual || [];
  const latest = annual.at(-1) || {};
  const previous = annual.at(-2) || {};
  const ratios = state.financialRatios || {};
  const price = state.stockPrice || {};

  return {
    growthAnalysis: {
      revenueGrowth: Number(growthRate(latest.revenue, previous.revenue).toFixed(2)),
      epsGrowth: Number(growthRate(latest.eps, previous.eps).toFixed(2)),
      verdict: growthRate(latest.revenue, previous.revenue) > 10 ? "Revenue compounding is above mature-market baseline." : "Growth is moderate and needs catalyst support."
    },
    profitabilityAnalysis: {
      grossMargin: ratios.grossMargin,
      operatingMargin: ratios.operatingMargin,
      profitMargin: ratios.profitMargin,
      roe: ratios.roe,
      roa: ratios.roa
    },
    valuationAnalysis: {
      peRatio: ratios.peRatio,
      pegRatio: ratios.pegRatio,
      pbRatio: ratios.pbRatio,
      evToEbitda: ratios.evToEbitda,
      verdict: ratios.peRatio > 35 ? "Premium valuation requires sustained growth execution." : "Valuation is within a more reasonable quality-growth range."
    },
    liquidityAnalysis: {
      currentRatio: ratios.currentRatio,
      quickRatio: ratios.quickRatio,
      verdict: ratios.currentRatio >= 1.5 ? "Liquidity buffer appears healthy." : "Liquidity should be monitored closely."
    },
    debtAnalysis: {
      debtToEquity: ratios.debtToEquity,
      verdict: ratios.debtToEquity <= 0.5 ? "Leverage is manageable." : "Leverage may amplify downside in weaker cycles."
    },
    cashFlowAnalysis: {
      freeCashFlow: state.cashFlow.freeCashFlow || latest.freeCashFlow,
      shareBuybacks: state.cashFlow.shareRepurchases || 0,
      dividendYield: ratios.dividendYield
    },
    technicalIndicators: {
      beta: ratios.beta || price.beta,
      volatility: ratios.volatility || price.volatility,
      high52Week: price.high52Week,
      low52Week: price.low52Week,
      movingAverage50: price.movingAverage50,
      movingAverage200: price.movingAverage200,
      rsi: price.rsi,
      macd: price.macd,
      support: price.support,
      resistance: price.resistance,
      momentum: price.momentum
    },
    industryAnalysis: {
      sector: state.companyProfile.sector,
      industry: state.companyProfile.industry,
      view: "Industry positioning is assessed against growth durability, margin quality, capital intensity, and regulation."
    },
    competitivePosition: {
      moat: "Brand, scale, distribution, product velocity, ecosystem effects, and execution quality.",
      rating: ratios.roe > 0.18 && ratios.grossMargin > 0.35 ? "Strong" : "Developing"
    },
    macroeconomicRisks: {
      rates: ratios.peRatio > 30 ? "Sensitive to discount-rate pressure" : "Moderate",
      inflation: "Input costs and consumer demand elasticity remain watch items.",
      cycle: "End-market demand could soften during economic slowdowns."
    },
    socialSentiment: {
      bullishPercent: state.sentiment.bullishPercent,
      bearishPercent: state.sentiment.bearishPercent,
      neutralPercent: state.sentiment.neutralPercent,
      note: "Social sentiment is approximated from public news unless a dedicated social data provider is configured."
    }
  };
}

async function validateCompanyNode(state) {
  const startedAt = Date.now();
  if (!state.company?.trim()) throw new Error("Company is required");
  return { company: state.company.trim(), ...nodeTrace("Validate Company", startedAt) };
}

async function getStockSymbolNode(state) {
  const startedAt = Date.now();
  const raw = await companyResearchTool.invoke({ company: state.company });
  const data = JSON.parse(raw);
  return {
    ticker: data.ticker,
    companyProfile: data.profile,
    sources: [{ name: "Company profile", url: "https://financialmodelingprep.com", type: "financial" }],
    ...nodeTrace("Get Stock Symbol + Fetch Company Profile", startedAt, { ticker: data.ticker })
  };
}

async function financialStatementsNode(state) {
  const startedAt = Date.now();
  const raw = await financialStatementTool.invoke({ company: state.company, ticker: state.ticker });
  const data = JSON.parse(raw);
  return {
    financialStatements: data.statements,
    balanceSheet: data.statements.balanceSheet,
    incomeStatement: data.statements.incomeStatement,
    cashFlow: data.statements.cashFlow,
    earnings: data.statements.earnings,
    financialRatios: data.ratios,
    insiderTrading: data.ownership.insiderTransactions,
    institutionalOwnership: data.ownership.institutionalOwnership,
    ...nodeTrace("Fetch Financial Statements + Ratios + Ownership", startedAt)
  };
}

async function stockPriceNode(state) {
  const startedAt = Date.now();
  const raw = await stockPriceTool.invoke({ ticker: state.ticker });
  return { stockPrice: JSON.parse(raw), ...nodeTrace("Fetch Latest Stock Price", startedAt) };
}

async function analystRatingsNode(state) {
  const startedAt = Date.now();
  const ratings = await fetchAnalystRatings(state.ticker);
  const raw = await analystRatingTool.invoke({ ratings });
  return { analystRatings: JSON.parse(raw), ...nodeTrace("Fetch Analyst Ratings", startedAt) };
}

async function newsNode(state) {
  const startedAt = Date.now();
  const raw = await newsTool.invoke({ company: state.company });
  return {
    news: JSON.parse(raw),
    sources: [
      ...state.sources,
      { name: "Latest news", url: "https://newsapi.org", type: "news" },
      { name: "GNews", url: "https://gnews.io", type: "news" }
    ],
    ...nodeTrace("Fetch Latest News", startedAt)
  };
}

async function secAndWebSearchNode(state) {
  const startedAt = Date.now();
  const raw = await webSearchTool.invoke({ query: `${state.company} ${state.ticker} SEC filings earnings industry risks` });
  const results = JSON.parse(raw);
  const secFilings = results.filter((item) => /sec|10-k|10-q|8-k|edgar/i.test(`${item.title} ${item.content || ""}`));
  return {
    webResearch: results,
    secFilings,
    sources: [
      ...state.sources,
      ...results.slice(0, 5).map((item) => ({ name: item.title, url: item.url, type: "web" }))
    ],
    ...nodeTrace("Fetch SEC Filings + Search Web", startedAt)
  };
}

async function sentimentNode(state) {
  const startedAt = Date.now();
  const raw = await sentimentAnalysisTool.invoke({ news: state.news });
  return { sentiment: JSON.parse(raw), ...nodeTrace("Analyze News + Social Sentiment", startedAt) };
}

async function riskNode(state) {
  const startedAt = Date.now();
  const raw = await riskAnalysisTool.invoke({ ratios: state.financialRatios, price: state.stockPrice, news: state.news });
  return { riskAnalysis: JSON.parse(raw), ...nodeTrace("Analyze Risks", startedAt) };
}

async function factorAnalysisNode(state) {
  const startedAt = Date.now();
  return { ...buildAnalyses(state), ...nodeTrace("Analyze Fundamentals + Valuation + Growth + Industry", startedAt) };
}

function fallbackMarkdown(state) {
  const sources = state.sources.map((source) => `- [${source.name}](${source.url})`).join("\n");
  const annual = state.financialStatements.annual || [];
  const latest = annual.at(-1) || {};
  const risks = Object.entries(state.riskAnalysis)
    .filter(([key]) => key !== "riskScore")
    .map(([key, value]) => `- ${key}: ${value}`)
    .join("\n");

  return `# ${state.companyProfile.name || state.company} Investment Research Report

## Executive Summary
Recommendation: **${state.recommendation}** with **${state.confidenceScore}% confidence**. The decision reflects financial quality, growth, valuation, sentiment, technical posture, and risk-adjusted downside.

## Company Overview
${state.companyProfile.description || "Company profile unavailable."}

- Ticker: ${state.ticker}
- Sector: ${state.companyProfile.sector || "N/A"}
- Industry: ${state.companyProfile.industry || "N/A"}
- Market capitalization: ${state.companyProfile.marketCapitalization || state.stockPrice.marketCap || "N/A"}

## Financial Health
- Revenue: ${latest.revenue || "N/A"}
- EPS: ${latest.eps || "N/A"}
- Free cash flow: ${state.cashFlowAnalysis.freeCashFlow || "N/A"}
- Current ratio: ${state.liquidityAnalysis.currentRatio || "N/A"}
- Debt to equity: ${state.debtAnalysis.debtToEquity || "N/A"}

## Valuation
- PE: ${state.valuationAnalysis.peRatio || "N/A"}
- PEG: ${state.valuationAnalysis.pegRatio || "N/A"}
- PB: ${state.valuationAnalysis.pbRatio || "N/A"}
- EV/EBITDA: ${state.valuationAnalysis.evToEbitda || "N/A"}

## News Summary
${state.news.map((item) => `- ${item.sentiment || "Neutral"}: ${item.title}`).join("\n")}

## Sentiment Score
Bullish ${state.sentiment.bullishPercent}% / Neutral ${state.sentiment.neutralPercent}% / Bearish ${state.sentiment.bearishPercent}%.

## Risk Assessment
${risks}

## Technical Analysis
Price: ${state.stockPrice.price}. RSI: ${state.technicalIndicators.rsi}. Support: ${state.technicalIndicators.support}. Resistance: ${state.technicalIndicators.resistance}. Momentum: ${state.technicalIndicators.momentum}.

## Industry Comparison
${state.industryAnalysis.view} Competitive position is rated **${state.competitivePosition.rating}**.

## Investment Recommendation
**${state.recommendation}**.

Short-term outlook: ${state.technicalIndicators.momentum === "Positive" ? "Constructive but valuation-sensitive." : "Mixed until momentum improves."}

Long-term outlook: Dependent on durable revenue growth, margin expansion, balance-sheet discipline, and execution against industry competition.

## Bull Case
- Revenue and EPS growth continue compounding.
- Margin structure stays resilient.
- Catalysts from product execution, buybacks, or analyst revisions improve sentiment.

## Bear Case
- Valuation multiple compresses.
- Macro or regulatory pressure hits demand.
- Competitive intensity weakens margins.

## Key Catalysts
- Earnings surprise
- Product launches
- Analyst upgrades
- Regulatory clarity
- Capital returns

## Major Risks
- ${state.riskAnalysis.valuationRisk || "Valuation"} risk
- ${state.riskAnalysis.marketRisk || "Market"} risk
- ${state.riskAnalysis.financialRisk || "Financial"} risk

## SWOT Analysis
Strengths: Brand, scale, operating leverage, and cash generation.
Weaknesses: Valuation sensitivity and execution expectations.
Opportunities: New products, market expansion, AI/software leverage, and industry consolidation.
Threats: Regulation, competition, rates, FX, and legal events.

## Pros
- Quality growth profile
- Positive cash flow generation
- Institutional ownership support

## Cons
- Multiple risk
- Macro sensitivity
- News-cycle volatility

## Sources Used
${sources}`;
}

async function recommendationNode(state) {
  const startedAt = Date.now();
  const scores = calculateFactorScores(state);
  const raw = await recommendationGeneratorTool.invoke({ scores });
  const decision = JSON.parse(raw);
  const nextState = { ...state, ...decision };
  let reportMarkdown = fallbackMarkdown(nextState);
  let errors = state.errors || [];

  if (env.openAiKey) {
    try {
      const model = new ChatOpenAI({ model: env.openAiModel, apiKey: env.openAiKey, temperature: 0.2 });
      const response = await model.invoke([
        new SystemMessage(recommendationSystemPrompt),
        new HumanMessage(JSON.stringify({ ...nextState, factorScores: scores }, null, 2))
      ]);
      reportMarkdown = response.content;
    } catch (error) {
      const isAuthError = error.status === 401 || error.status === 403;
      const isQuotaError = error.status === 429 || error.message?.includes("quota") || error.message?.includes("Quota") || error.message?.includes("billing") || error.message?.includes("Limit");
      if (isAuthError || isQuotaError) {
        disableOpenAi();
      }
      reportMarkdown = `${reportMarkdown}

## LLM Generation Notice
The structured research workflow completed, but the configured LLM provider could not generate the narrative overlay.
Provider error: ${error?.status || "unknown"} ${error?.name || "LLMError"}.
The recommendation above was produced by the deterministic factor model fallback.`;
      errors = [...errors, { node: "Generate Final Recommendation", message: error.message }];
    }
  }

  return {
    recommendation: decision.recommendation,
    confidenceScore: decision.confidenceScore,
    reportMarkdown,
    errors,
    ...nodeTrace("Generate Final Recommendation", startedAt, { recommendation: decision.recommendation, confidenceScore: decision.confidenceScore })
  };
}

export function createInvestmentResearchGraph() {
  return new StateGraph(ResearchState)
    .addNode("validateCompany", validateCompanyNode)
    .addNode("getStockSymbol", getStockSymbolNode)
    .addNode("fetchFinancialStatements", financialStatementsNode)
    .addNode("fetchStockPrice", stockPriceNode)
    .addNode("fetchAnalystRatings", analystRatingsNode)
    .addNode("fetchLatestNews", newsNode)
    .addNode("fetchSecFilingsAndSearchWeb", secAndWebSearchNode)
    .addNode("analyzeSentiment", sentimentNode)
    .addNode("analyzeRisks", riskNode)
    .addNode("analyzeFactors", factorAnalysisNode)
    .addNode("generateFinalRecommendation", recommendationNode)
    .addEdge(START, "validateCompany")
    .addEdge("validateCompany", "getStockSymbol")
    .addEdge("getStockSymbol", "fetchFinancialStatements")
    .addEdge("fetchFinancialStatements", "fetchStockPrice")
    .addEdge("fetchStockPrice", "fetchAnalystRatings")
    .addEdge("fetchAnalystRatings", "fetchLatestNews")
    .addEdge("fetchLatestNews", "fetchSecFilingsAndSearchWeb")
    .addEdge("fetchSecFilingsAndSearchWeb", "analyzeSentiment")
    .addEdge("analyzeSentiment", "analyzeRisks")
    .addEdge("analyzeRisks", "analyzeFactors")
    .addEdge("analyzeFactors", "generateFinalRecommendation")
    .addEdge("generateFinalRecommendation", END)
    .compile();
}

export async function runInvestmentResearch(company) {
  const graph = createInvestmentResearchGraph();
  return graph.invoke(
    { company },
    {
      configurable: {
        thread_id: `${company}-${Date.now()}`
      },
      runName: `Investment Research: ${company}`,
      tags: ["investment-agent", "langgraph", env.langSmithProject]
    }
  );
}
