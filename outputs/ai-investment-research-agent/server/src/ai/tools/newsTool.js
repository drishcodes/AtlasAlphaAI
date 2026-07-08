import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { fetchLatestNews } from "../../services/newsService.js";

export const newsTool = tool(
  async ({ company }) => JSON.stringify(await fetchLatestNews(company)),
  {
    name: "news_tool",
    description: "Collects latest company news and raw article metadata.",
    schema: z.object({ company: z.string() })
  }
);
