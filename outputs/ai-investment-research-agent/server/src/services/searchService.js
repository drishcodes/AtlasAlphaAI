import axios from "axios";
import { env } from "../config/env.js";
import { cached } from "./cacheService.js";
import { withRetry } from "../utils/retry.js";
import { logger } from "../config/logger.js";

const fallbackResults = [
  {
    title: "SEC EDGAR Company Filings",
    url: "https://www.sec.gov/edgar/searchedgar/companysearch",
    content: "Official SEC filings can be checked for 10-K, 10-Q, 8-K, and proxy disclosures."
  },
  {
    title: "Investor Relations",
    url: "https://example.com/investor-relations",
    content: "Company investor relations pages usually include earnings releases, presentations, and transcripts."
  }
];

function isProviderArtifact(item) {
  return /no valid crumb|crumb is included|unauthorized crumb|csrf|forbidden/i.test(
    `${item?.title || ""} ${item?.content || ""} ${item?.description || ""}`
  );
}

export async function tavilySearch(query) {
  return cached(`search:${query}`, async () => {
    if (!env.tavilyKey) {
      return fallbackResults;
    }

    try {
      const response = await withRetry(
        () =>
          axios.post(
            "https://api.tavily.com/search",
            {
              api_key: env.tavilyKey,
              query,
              search_depth: "advanced",
              include_answer: true,
              max_results: 8
            },
            { timeout: 12000 }
          ),
        { label: "Tavily search" }
      );
      const cleanResults = (response.data.results || []).filter((item) => !isProviderArtifact(item));
      return cleanResults.length ? cleanResults : fallbackResults;
    } catch (error) {
      logger.warn({ err: error.message }, "Tavily search failed, falling back to curated research sources");
      return fallbackResults;
    }
  }, 900);
}
