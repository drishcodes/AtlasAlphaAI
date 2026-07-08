import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiBookmark } from "react-icons/fi";
import { fetchReports, toggleBookmark } from "../services/api.js";

export default function Reports() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    fetchReports().then(setReports).catch(() => toast.error("Could not load reports"));
  }, []);

  async function bookmark(event, id) {
    event.preventDefault();
    const updated = await toggleBookmark(id);
    setReports((items) => items.map((item) => (item._id === id ? updated : item)));
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-cobalt">Saved</p>
        <h1 className="text-3xl font-bold">Research Reports</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reports.map((report) => (
          <Link key={report._id} to={`/reports/${report._id}`} className="metric-card block">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-cobalt">{report.ticker}</p>
                <h2 className="text-xl font-bold">{report.company}</h2>
              </div>
              <button className="icon-button" onClick={(event) => bookmark(event, report._id)} title="Bookmark">
                <FiBookmark className={report.bookmarked ? "fill-current text-amber" : ""} />
              </button>
            </div>
            <div className="mt-5 flex items-center justify-between">
              <span className="rounded-lg bg-ink px-3 py-2 text-sm font-bold text-white dark:bg-white dark:text-ink">{report.recommendation}</span>
              <strong>{report.confidenceScore}%</strong>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
