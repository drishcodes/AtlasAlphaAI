import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { tavilySearch } from "../../services/searchService.js";

export const webSearchTool = tool(
  async ({ query }) => JSON.stringify(await tavilySearch(query)),
  {
    name: "web_search_tool",
    description: "Searches the web with Tavily for SEC filings, earnings, industry, and macro context.",
    schema: z.object({ query: z.string() })
  }
);
