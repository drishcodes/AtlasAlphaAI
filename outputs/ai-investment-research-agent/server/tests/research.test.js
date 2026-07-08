import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

describe("research API", () => {
  it("generates a demo-mode report", async () => {
    const response = await request(createApp()).post("/api/research").send({ company: "Tesla" });
    expect(response.status).toBe(201);
    expect(response.body.report.recommendation).toMatch(/Invest|Hold|Avoid/);
    expect(response.body.report.reportMarkdown).toContain("Investment Research Report");
  }, 20000);
});
