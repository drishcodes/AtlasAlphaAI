import dotenv from "dotenv";

dotenv.config();

let openAiFailedGlobally = false;
let fmpFailedGlobally = false;

export function disableOpenAi() {
  openAiFailedGlobally = true;
}

export function disableFmp() {
  fmpFailedGlobally = true;
}

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 8080),
  clientUrl: (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/$/, ""),
  mongoUri: process.env.MONGODB_URI || "",
  get openAiKey() {
    return openAiFailedGlobally ? "" : (process.env.OPENAI_API_KEY || "");
  },
  openAiModel: process.env.OPENAI_MODEL || "gpt-4.1-mini",
  finnhubKey: process.env.FINNHUB_API_KEY || "",
  get fmpKey() {
    return fmpFailedGlobally ? "" : (process.env.FMP_API_KEY || "");
  },
  get fmpEnabled() {
    if (fmpFailedGlobally) return false;
    return process.env.FMP_ENABLED === "true";
  },
  alphaVantageKey: process.env.ALPHA_VANTAGE_API_KEY || "",
  newsApiKey: process.env.NEWS_API_KEY || "",
  gnewsKey: process.env.GNEWS_API_KEY || "",
  tavilyKey: process.env.TAVILY_API_KEY || "",
  langSmithProject: process.env.LANGCHAIN_PROJECT || "ai-investment-research-agent"
};

export const hasLiveDataKeys = Boolean(env.finnhubKey || env.alphaVantageKey || (env.fmpEnabled && env.fmpKey));
