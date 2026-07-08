import { useState } from "react";
import toast from "react-hot-toast";
import { FiColumns } from "react-icons/fi";
import { compareCompanies } from "../services/api.js";
import { LoadingResearch } from "../components/LoadingResearch.jsx";
import { ScoreGauge } from "../components/ScoreGauge.jsx";

function ComparisonCard({ report }) {
  if (!report) return null;
  const state = report.state || {};
  return (
    <div className="panel rounded-lg p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-cobalt">{state.ticker}</p>
          <h2 className="text-2xl font-bold">{report.company}</h2>
        </div>
        <span className="rounded-lg bg-ink px-3 py-2 text-sm font-bold text-white dark:bg-white dark:text-ink">{report.recommendation}</span>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <ScoreGauge label="Confidence" value={report.confidenceScore} />
        <ScoreGauge label="Bullish Sentiment" value={state.sentiment?.bullishPercent || 0} tone="amber" />
      </div>
      <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
        <p>PE: <strong>{state.valuationAnalysis?.peRatio || "N/A"}</strong></p>
        <p>EV/EBITDA: <strong>{state.valuationAnalysis?.evToEbitda || "N/A"}</strong></p>
        <p>Revenue growth: <strong>{state.growthAnalysis?.revenueGrowth || "N/A"}%</strong></p>
        <p>Debt/Equity: <strong>{state.debtAnalysis?.debtToEquity || "N/A"}</strong></p>
      </div>
    </div>
  );
}

export default function Compare() {
  const [left, setLeft] = useState("Apple");
  const [right, setRight] = useState("Microsoft");
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      setComparison(await compareCompanies(left, right));
      toast.success("Comparison complete");
    } catch (error) {
      toast.error(error.response?.data?.message || "Comparison failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-cobalt">Compare</p>
        <h1 className="text-3xl font-bold">Side-by-side investment report</h1>
      </div>
      <form onSubmit={submit} className="panel grid gap-3 rounded-lg p-4 md:grid-cols-[1fr_1fr_auto]">
        <input className="input" value={left} onChange={(event) => setLeft(event.target.value)} />
        <input className="input" value={right} onChange={(event) => setRight(event.target.value)} />
        <button className="primary-button"><FiColumns /> Compare</button>
      </form>
      {loading && <LoadingResearch />}
      {comparison && !loading && (
        <div className="grid gap-5 xl:grid-cols-2">
          <ComparisonCard report={comparison.left} />
          <ComparisonCard report={comparison.right} />
        </div>
      )}
    </div>
  );
}
