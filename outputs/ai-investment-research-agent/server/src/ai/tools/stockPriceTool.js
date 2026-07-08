import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { fetchStockPrice } from "../../services/financialApiService.js";

export const stockPriceTool = tool(
  async ({ ticker }) => JSON.stringify(await fetchStockPrice(ticker)),
  {
    name: "stock_price_tool",
    description: "Fetches latest price, price change, 52-week range, momentum, moving averages, RSI, MACD, support, and resistance.",
    schema: z.object({ ticker: z.string() })
  }
);
