import { useState } from "react";
import toast from "react-hot-toast";
import { FiSearch } from "react-icons/fi";
import { researchCompany } from "../services/api.js";
import { LoadingResearch } from "../components/LoadingResearch.jsx";
import { ReportPanel } from "../components/ReportPanel.jsx";
import { ScoreGauge } from "../components/ScoreGauge.jsx";
import { CashFlowChart, EpsChart, RevenueChart } from "../components/charts/FinancialCharts.jsx";

export default function Research() {
  const [company, setCompany] = useState("Tesla");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (!company.trim()) return;
    setLoading(true);
    try {
      const nextReport = await researchCompany(company);
      setReport(nextReport);
      toast.success(`${nextReport.recommendation} recommendation generated`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Research failed");
    } finally {
      setLoading(false);
    }
  }

  const state = report?.state || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-cobalt">Research</p>
          <h1 className="text-3xl font-bold">Company Investment Agent</h1>
        </div>
        <form onSubmit={submit} className="flex w-full gap-2 md:w-[520px]">
          <input className="input" value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Enter company name" />
          <button className="primary-button" disabled={loading}><FiSearch /> Research</button>
        </form>
      </div>

      {loading && <LoadingResearch />}

      {report && !loading && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <ScoreGauge label="Investment Confidence" value={report.confidenceScore} />
            <ScoreGauge label="Sentiment" value={state.sentiment?.bullishPercent || 0} tone="amber" />
            <ScoreGauge label="Risk Control" value={Math.max(0, 100 - (state.riskAnalysis?.riskScore || 50))} tone="coral" />
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <RevenueChart annual={state.financialStatements?.annual || []} />
            <EpsChart annual={state.financialStatements?.annual || []} />
            <CashFlowChart annual={state.financialStatements?.annual || []} />
          </div>

          <ReportPanel report={report} />
        </>
      )}
    </div>
  );
}
