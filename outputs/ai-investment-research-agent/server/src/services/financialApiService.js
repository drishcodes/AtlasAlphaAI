import axios from "axios";
import { env, disableFmp, hasLiveDataKeys } from "../config/env.js";
import { cached } from "./cacheService.js";
import { withRetry } from "../utils/retry.js";
import { demoAnalystRatings, demoFinancials, demoOwnership, demoPrice, demoProfile, demoRatios } from "./demoData.js";
import { logger } from "../config/logger.js";

const http = axios.create({ timeout: 9000 });

async function getJson(url, params = {}) {
  const response = await withRetry(() => http.get(url, { params }), { label: url });
  return response.data;
}

function getFmpKey() {
  return env.fmpEnabled ? env.fmpKey?.trim() : "";
}

function fmpRequest(params = {}) {
  const apikey = getFmpKey();
  return {
    params: { ...params, apikey },
    headers: { apikey }
  };
}

async function getFmpJson(url, params = {}) {
  try {
    const data = await withRetry(async () => {
      const response = await http.get(url, fmpRequest(params));
      const resData = response.data;
      if (resData && (resData["Error Message"] || resData["errorMessage"])) {
        const errMsg = resData["Error Message"] || resData["errorMessage"];
        const err = new Error(errMsg);
        err.noRetry = true;
        throw err;
      }
      return resData;
    }, { label: url });
    return data;
  } catch (err) {
    const isAuthError = err.response?.status === 401 || err.response?.status === 403;
    const isApiError = err.noRetry || err.message?.includes("API key") || err.message?.includes("Endpoint");
    if (isAuthError || isApiError) {
      logger.error({ err: err.message }, "FMP API key is invalid or not working. Disabling FMP.");
      disableFmp();
    }
    throw err;
  }
}

function publicCompanyNotFound(company) {
  const error = new Error(`Could not find a publicly traded company or stock symbol for "${company}". Please enter a listed company name or ticker, such as Tesla, Apple, MSFT, or NVDA.`);
  error.statusCode = 404;
  return error;
}

function normalizeTicker(value) {
  return String(value || "").trim().toUpperCase();
}

function isLikelyEquity(item) {
  const text = `${item?.type || ""} ${item?.description || ""} ${item?.displaySymbol || ""} ${item?.symbol || ""}`.toLowerCase();
  return !/fund|etf|forex|crypto|index|warrant|right|unit|preferred/.test(text);
}

function isKnownDemoCompany(company) {
  return ["tesla", "apple", "microsoft", "nvidia"].includes(company.toLowerCase().trim());
}

async function resolveWithFinnhub(company) {
  if (!env.finnhubKey) return null;
  const query = company.trim();
  const data = await getJson("https://finnhub.io/api/v1/search", { q: query, token: env.finnhubKey });
  const results = (data?.result || []).filter(isLikelyEquity);
  const exact = results.find((item) => normalizeTicker(item.symbol) === normalizeTicker(query) || item.description?.toLowerCase() === query.toLowerCase());
  const match = exact || results[0];
  if (!match?.symbol) return null;
  return {
    ticker: normalizeTicker(match.symbol),
    name: match.description || company,
    exchange: match.primaryExchange || "US",
    provider: "Finnhub"
  };
}

async function resolveWithAlphaVantage(company) {
  if (!env.alphaVantageKey) return null;
  const query = company.trim();
  const data = await getJson("https://www.alphavantage.co/query", {
    function: "SYMBOL_SEARCH",
    keywords: query,
    apikey: env.alphaVantageKey
  });
  const matches = data?.bestMatches || [];
  const usEquities = matches.filter((item) => item["4. region"] === "United States" || item["8. currency"] === "USD");
  const match = usEquities[0] || matches[0];
  if (!match?.["1. symbol"]) return null;
  return {
    ticker: normalizeTicker(match["1. symbol"]),
    name: match["2. name"] || company,
    exchange: match["4. region"] || "US",
    provider: "Alpha Vantage"
  };
}

export async function resolveCompany(company) {
  return cached(`resolve:${company}`, async () => {
    if (getFmpKey()) {
      try {
        const result = await getFmpJson("https://financialmodelingprep.com/api/v3/search", {
          query: company,
          limit: 1
        });
        if (result?.[0]) {
          return {
            ticker: result[0].symbol,
            name: result[0].name || company,
            exchange: result[0].exchangeShortName || result[0].stockExchange
          };
        }
      } catch (err) {
        logger.warn({ err: err.message }, "FMP resolveCompany failed, falling back to demo data");
      }
    }

    try {
      const finnhubMatch = await resolveWithFinnhub(company);
      if (finnhubMatch) return finnhubMatch;
    } catch (err) {
      logger.warn({ err: err.message }, "Finnhub symbol search failed");
    }

    try {
      const alphaMatch = await resolveWithAlphaVantage(company);
      if (alphaMatch) return alphaMatch;
    } catch (err) {
      logger.warn({ err: err.message }, "Alpha Vantage symbol search failed");
    }

    if (hasLiveDataKeys && !isKnownDemoCompany(company)) {
      throw publicCompanyNotFound(company);
    }

    const profile = demoProfile(company);
    return { ticker: profile.ticker, name: profile.name, exchange: profile.exchange, provider: "Demo" };
  });
}

export async function fetchCompanyProfile(company, ticker) {
  return cached(`profile:${ticker}`, async () => {
    if (getFmpKey()) {
      try {
        const data = await getFmpJson(`https://financialmodelingprep.com/api/v3/profile/${ticker}`);
        if (data?.[0]) return data[0];
      } catch (err) {
        logger.warn({ err: err.message }, "FMP fetchCompanyProfile failed, falling back to demo data");
      }
    }

    if (env.finnhubKey) {
      try {
        const profile = await getJson("https://finnhub.io/api/v1/stock/profile2", { symbol: ticker, token: env.finnhubKey });
        if (profile?.ticker) {
          return {
            ticker: profile.ticker,
            name: profile.name || company,
            exchange: profile.exchange,
            industry: profile.finnhubIndustry,
            sector: profile.finnhubIndustry,
            country: profile.country,
            marketCapitalization: profile.marketCapitalization ? profile.marketCapitalization * 1000000 : undefined,
            description: `${profile.name || company} is a publicly traded company resolved through Finnhub. Detailed statement data may use fallback estimates when statement APIs are unavailable.`
          };
        }
      } catch (err) {
        logger.warn({ err: err.message }, "Finnhub fetchCompanyProfile failed");
      }
    }

    const demo = demoProfile(company);
    if (!hasLiveDataKeys || demo.ticker === ticker) return demo;

    return {
      ticker,
      name: company,
      exchange: "US",
      industry: "Public Equity",
      sector: "Public Equity",
      country: "US",
      description: `${company} was resolved to ticker ${ticker}, but a detailed company profile was not available from the configured providers.`
    };
  });
}

export async function fetchFinancialStatements(company, ticker) {
  return cached(`financials:${ticker}`, async () => {
    const fallback = demoFinancials(company);
    if (!getFmpKey()) return fallback;

    try {
      const [income, balance, cash] = await Promise.all([
        getFmpJson(`https://financialmodelingprep.com/api/v3/income-statement/${ticker}`, { period: "annual", limit: 4 }),
        getFmpJson(`https://financialmodelingprep.com/api/v3/balance-sheet-statement/${ticker}`, { period: "annual", limit: 1 }),
        getFmpJson(`https://financialmodelingprep.com/api/v3/cash-flow-statement/${ticker}`, { period: "annual", limit: 1 })
      ]);

      return {
        annual: (income || []).slice(0, 4).reverse().map((row) => ({
          year: Number(String(row.calendarYear || row.date).slice(0, 4)),
          revenue: row.revenue,
          netIncome: row.netIncome,
          eps: row.eps,
          operatingMargin: row.operatingIncomeRatio,
          grossMargin: row.grossProfitRatio,
          freeCashFlow: cash?.[0]?.freeCashFlow
        })),
        incomeStatement: income?.[0] || fallback.incomeStatement,
        balanceSheet: balance?.[0] || fallback.balanceSheet,
        cashFlow: cash?.[0] || fallback.cashFlow,
        earnings: fallback.earnings
      };
    } catch (err) {
      logger.warn({ err: err.message }, "FMP fetchFinancialStatements failed, falling back to demo data");
      return fallback;
    }
  });
}

export async function fetchRatios(ticker) {
  return cached(`ratios:${ticker}`, async () => {
    if (getFmpKey()) {
      try {
        const data = await getFmpJson(`https://financialmodelingprep.com/api/v3/ratios-ttm/${ticker}`);
        if (data?.[0]) {
          return {
            peRatio: data[0].peRatioTTM,
            pegRatio: data[0].pegRatioTTM,
            pbRatio: data[0].priceToBookRatioTTM,
            evToEbitda: data[0].enterpriseValueMultipleTTM,
            debtToEquity: data[0].debtEquityRatioTTM,
            currentRatio: data[0].currentRatioTTM,
            quickRatio: data[0].quickRatioTTM,
            roe: data[0].returnOnEquityTTM,
            roa: data[0].returnOnAssetsTTM,
            grossMargin: data[0].grossProfitMarginTTM,
            operatingMargin: data[0].operatingProfitMarginTTM,
            profitMargin: data[0].netProfitMarginTTM,
            dividendYield: data[0].dividendYieldTTM
          };
        }
      } catch (err) {
        logger.warn({ err: err.message }, "FMP fetchRatios failed, falling back to demo data");
      }
    }
    return demoRatios();
  });
}

export async function fetchStockPrice(ticker) {
  return cached(`price:${ticker}`, async () => {
    if (env.finnhubKey) {
      try {
        const quote = await getJson("https://finnhub.io/api/v1/quote", { symbol: ticker, token: env.finnhubKey });
        if (quote?.c) {
          return {
            price: quote.c,
            change: quote.d,
            changePercent: quote.dp,
            high52Week: quote.h,
            low52Week: quote.l,
            movingAverage50: null,
            movingAverage200: null,
            rsi: null,
            macd: null,
            support: Math.round(quote.c * 0.9),
            resistance: Math.round(quote.c * 1.08),
            momentum: quote.d >= 0 ? "Positive" : "Negative"
          };
        }
      } catch (err) {
        logger.warn({ err: err.message }, "Finnhub fetchStockPrice failed, falling back to demo data");
      }
    }
    return demoPrice();
  }, 120);
}

export async function fetchOwnership(ticker) {
  return cached(`ownership:${ticker}`, async () => demoOwnership(), 1800);
}

export async function fetchAnalystRatings(ticker) {
  return cached(`analysts:${ticker}`, async () => {
    if (env.finnhubKey) {
      try {
        const trend = await getJson("https://finnhub.io/api/v1/stock/recommendation", { symbol: ticker, token: env.finnhubKey });
        if (trend?.[0]) {
          const row = trend[0];
          return {
            consensus: row.strongBuy + row.buy > row.hold + row.sell ? "Buy" : "Hold",
            targetPrice: null,
            upsidePercent: null,
            buy: row.strongBuy + row.buy,
            hold: row.hold,
            sell: row.sell + row.strongSell
          };
        }
      } catch (err) {
        logger.warn({ err: err.message }, "Finnhub fetchAnalystRatings failed, falling back to demo data");
      }
    }
    return demoAnalystRatings();
  });
}
