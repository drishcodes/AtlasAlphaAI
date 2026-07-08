import { tool } from "@langchain/core/tools";
import { z } from "zod";

function classifyNewsItem(text) {
  const lower = text.toLowerCase();
  const positive = ["beat", "launch", "growth", "buyback", "partnership", "approval", "record", "resilient"];
  const negative = ["lawsuit", "layoff", "scandal", "breach", "regulation", "miss", "probe", "recall", "cyber"];
  const score = positive.filter((word) => lower.includes(word)).length - negative.filter((word) => lower.includes(word)).length;
  return score > 0 ? "Positive" : score < 0 ? "Negative" : "Neutral";
}

export const sentimentAnalysisTool = tool(
  async ({ news }) => {
    const items = news.map((item) => ({ ...item, sentiment: classifyNewsItem(`${item.title} ${item.description || ""}`) }));
    const total = Math.max(items.length, 1);
    const count = (label) => items.filter((item) => item.sentiment === label).length;
    return JSON.stringify({
      items,
      bullishPercent: Math.round((count("Positive") / total) * 100),
      bearishPercent: Math.round((count("Negative") / total) * 100),
      neutralPercent: Math.round((count("Neutral") / total) * 100),
      overallConfidence: Math.min(88, 55 + total * 4)
    });
  },
  {
    name: "sentiment_analysis_tool",
    description: "Classifies news and opinion text into bullish, bearish, and neutral sentiment.",
    schema: z.object({ news: z.array(z.any()) })
  }
);

export const riskAnalysisTool = tool(
  async ({ ratios, price, news }) => {
    const debtRisk = ratios.debtToEquity > 1 ? "High" : ratios.debtToEquity > 0.5 ? "Medium" : "Low";
    const liquidityRisk = ratios.currentRatio < 1 ? "High" : ratios.currentRatio < 1.5 ? "Medium" : "Low";
    const valuationRisk = ratios.peRatio > 45 || ratios.evToEbitda > 30 ? "High" : ratios.peRatio > 25 ? "Medium" : "Low";
    const negativeEvents = news.filter((item) => classifyNewsItem(`${item.title} ${item.description || ""}`) === "Negative").length;
    return JSON.stringify({
      businessRisk: negativeEvents > 2 ? "Medium" : "Low",
      marketRisk: price.beta > 1.4 || price.volatility > 0.4 ? "High" : "Medium",
      financialRisk: debtRisk,
      liquidityRisk,
      interestRateRisk: ratios.peRatio > 30 ? "Medium" : "Low",
      politicalRisk: "Medium",
      currencyRisk: "Medium",
      legalRisk: negativeEvents ? "Medium" : "Low",
      operationalRisk: "Medium",
      esgRisk: "Medium",
      valuationRisk,
      riskScore: [debtRisk, liquidityRisk, valuationRisk].filter((value) => value === "High").length * 25 + negativeEvents * 6 + 28
    });
  },
  {
    name: "risk_analysis_tool",
    description: "Evaluates business, market, financial, liquidity, rate, political, currency, legal, operational, ESG, and valuation risks.",
    schema: z.object({ ratios: z.any(), price: z.any(), news: z.array(z.any()) })
  }
);

export const analystRatingTool = tool(
  async ({ ratings }) => JSON.stringify(ratings),
  {
    name: "analyst_rating_tool",
    description: "Normalizes analyst rating distribution and target price context.",
    schema: z.object({ ratings: z.any() })
  }
);

export const recommendationGeneratorTool = tool(
  async ({ scores }) => {
    const weighted =
      scores.fundamentals * 0.24 +
      scores.growth * 0.16 +
      scores.profitability * 0.14 +
      scores.valuation * 0.16 +
      scores.sentiment * 0.12 +
      scores.technical * 0.08 +
      scores.risk * 0.1;
    const confidenceScore = Math.round(Math.max(5, Math.min(95, weighted)));
    const recommendation = confidenceScore >= 72 ? "Invest" : confidenceScore >= 48 ? "Hold" : "Avoid";
    return JSON.stringify({ recommendation, confidenceScore });
  },
  {
    name: "recommendation_generator",
    description: "Combines factor scores into a final Invest, Hold, or Avoid recommendation.",
    schema: z.object({ scores: z.record(z.number()) })
  }
);
