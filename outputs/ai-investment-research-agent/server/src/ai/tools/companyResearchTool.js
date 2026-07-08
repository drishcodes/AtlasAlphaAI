import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { fetchCompanyProfile, resolveCompany } from "../../services/financialApiService.js";

export const companyResearchTool = tool(
  async ({ company }) => {
    const resolved = await resolveCompany(company);
    const profile = await fetchCompanyProfile(company, resolved.ticker);
    return JSON.stringify({ ...resolved, profile });
  },
  {
    name: "company_research_tool",
    description: "Validates a public company, resolves its stock symbol, and fetches company profile metadata.",
    schema: z.object({ company: z.string().min(1) })
  }
);
