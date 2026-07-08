const baseNews = [
  {
    title: "Company reports resilient demand and margin discipline",
    description: "Management highlighted product roadmap progress, pricing discipline, and operating efficiency.",
    url: "https://example.com/company-demand",
    source: "DemoWire",
    publishedAt: new Date().toISOString(),
    sentiment: "Positive"
  },
  {
    title: "Analysts debate valuation after recent rally",
    description: "Market participants remain split on whether earnings growth justifies the current multiple.",
    url: "https://example.com/valuation-debate",
    source: "MarketDesk",
    publishedAt: new Date().toISOString(),
    sentiment: "Neutral"
  },
  {
    title: "Regulatory and macro risks remain in focus",
    description: "Higher rates, currency movements, and policy scrutiny could pressure investor expectations.",
    url: "https://example.com/risk-focus",
    source: "GlobalMarkets",
    publishedAt: new Date().toISOString(),
    sentiment: "Negative"
  }
];

const companyProfiles = {
  tesla: {
    ticker: "TSLA",
    name: "Tesla, Inc.",
    exchange: "NASDAQ",
    industry: "Auto Manufacturers",
    sector: "Consumer Cyclical",
    country: "US",
    marketCapitalization: 785000000000,
    description:
      "Tesla designs, develops, manufactures, leases, and sells electric vehicles, energy generation, and storage systems."
  },
  apple: {
    ticker: "AAPL",
    name: "Apple Inc.",
    exchange: "NASDAQ",
    industry: "Consumer Electronics",
    sector: "Technology",
    country: "US",
    marketCapitalization: 3100000000000,
    description:
      "Apple designs smartphones, personal computers, tablets, wearables, and services across a global ecosystem."
  },
  microsoft: {
    ticker: "MSFT",
    name: "Microsoft Corporation",
    exchange: "NASDAQ",
    industry: "Software Infrastructure",
    sector: "Technology",
    country: "US",
    marketCapitalization: 3400000000000,
    description:
      "Microsoft develops cloud, productivity, AI, gaming, and enterprise software platforms worldwide."
  },
  nvidia: {
    ticker: "NVDA",
    name: "NVIDIA Corporation",
    exchange: "NASDAQ",
    industry: "Semiconductors",
    sector: "Technology",
    country: "US",
    marketCapitalization: 2900000000000,
    description:
      "NVIDIA designs GPUs, accelerated computing platforms, networking products, and AI infrastructure software."
  }
};

export function demoProfile(company) {
  const key = company.toLowerCase().trim();
  return (
    companyProfiles[key] || {
      ticker: key.slice(0, 4).toUpperCase(),
      name: company,
      exchange: "NASDAQ",
      industry: "Diversified",
      sector: "Public Equity",
      country: "US",
      marketCapitalization: 52000000000,
      description: `${company} is modeled with demo financial data until live financial API keys are configured.`
    }
  );
}

export function demoFinancials(company) {
  const profile = demoProfile(company);
  const growthBoost = profile.sector === "Technology" ? 1.16 : 1.08;
  const revenue = [74, 82, 96, 111].map((value, index) => Math.round(value * growthBoost ** index * 1e9));
  const netIncome = revenue.map((value, index) => Math.round(value * (0.13 + index * 0.015)));
  const eps = [2.1, 2.6, 3.15, 3.85].map((value) => Number((value * growthBoost).toFixed(2)));
  const freeCashFlow = revenue.map((value, index) => Math.round(value * (0.09 + index * 0.012)));

  return {
    annual: revenue.map((value, index) => ({
      year: 2022 + index,
      revenue: value,
      netIncome: netIncome[index],
      eps: eps[index],
      operatingMargin: Number((0.16 + index * 0.018).toFixed(3)),
      grossMargin: Number((0.37 + index * 0.01).toFixed(3)),
      freeCashFlow: freeCashFlow[index]
    })),
    incomeStatement: {
      revenue: revenue.at(-1),
      grossProfit: Math.round(revenue.at(-1) * 0.41),
      operatingIncome: Math.round(revenue.at(-1) * 0.21),
      netIncome: netIncome.at(-1),
      eps: eps.at(-1)
    },
    balanceSheet: {
      totalAssets: 145000000000,
      totalLiabilities: 62000000000,
      totalDebt: 23500000000,
      cashAndEquivalents: 28600000000,
      currentAssets: 52000000000,
      currentLiabilities: 31000000000,
      shareholderEquity: 83000000000
    },
    cashFlow: {
      operatingCashFlow: 18500000000,
      capitalExpenditure: -7200000000,
      freeCashFlow: freeCashFlow.at(-1),
      shareRepurchases: 4200000000,
      dividendsPaid: 900000000
    },
    earnings: [
      { quarter: "Q1", estimate: 0.91, actual: 0.96, surprise: 5.5 },
      { quarter: "Q2", estimate: 1.02, actual: 1.0, surprise: -2.0 },
      { quarter: "Q3", estimate: 1.09, actual: 1.18, surprise: 8.3 },
      { quarter: "Q4", estimate: 1.2, actual: 1.25, surprise: 4.2 }
    ]
  };
}

export function demoRatios() {
  return {
    peRatio: 31.4,
    pegRatio: 1.8,
    pbRatio: 8.7,
    evToEbitda: 22.6,
    debtToEquity: 0.28,
    currentRatio: 1.68,
    quickRatio: 1.15,
    roe: 0.24,
    roa: 0.13,
    grossMargin: 0.41,
    operatingMargin: 0.21,
    profitMargin: 0.16,
    dividendYield: 0.006,
    beta: 1.31,
    volatility: 0.34
  };
}

export function demoPrice() {
  return {
    price: 248.35,
    change: 3.28,
    changePercent: 1.34,
    high52Week: 299.29,
    low52Week: 138.8,
    marketCap: 785000000000,
    movingAverage50: 236.1,
    movingAverage200: 211.7,
    rsi: 58.4,
    macd: 2.4,
    support: 221,
    resistance: 268,
    momentum: "Positive"
  };
}

export function demoNews(company) {
  return baseNews.map((item) => ({ ...item, title: item.title.replace("Company", company) }));
}

export function demoOwnership() {
  return {
    insiderTransactions: [
      { owner: "Executive Team", type: "Buy", shares: 18000, value: 4200000, date: "2026-06-12" },
      { owner: "Director", type: "Sell", shares: 6500, value: 1510000, date: "2026-05-29" }
    ],
    institutionalOwnership: {
      percentage: 62.4,
      topHolders: ["Vanguard", "BlackRock", "State Street", "Fidelity"]
    }
  };
}

export function demoAnalystRatings() {
  return {
    consensus: "Moderate Buy",
    targetPrice: 286,
    upsidePercent: 15.2,
    buy: 22,
    hold: 14,
    sell: 4
  };
}
