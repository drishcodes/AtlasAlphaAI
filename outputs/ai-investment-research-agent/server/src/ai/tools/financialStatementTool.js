import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { fetchFinancialStatements, fetchOwnership, fetchRatios } from "../../services/financialApiService.js";

export const financialStatementTool = tool(
  async ({ company, ticker }) => {
    const [statements, ratios, ownership] = await Promise.all([
      fetchFinancialStatements(company, ticker),
      fetchRatios(ticker),
      fetchOwnership(ticker)
    ]);
    return JSON.stringify({ statements, ratios, ownership });
  },
  {
    name: "financial_statement_tool",
    description: "Fetches income statement, balance sheet, cash flow, key ratios, insider transactions, and ownership.",
    schema: z.object({ company: z.string(), ticker: z.string() })
  }
);
