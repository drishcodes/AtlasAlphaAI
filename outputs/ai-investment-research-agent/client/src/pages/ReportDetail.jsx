import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { fetchReport } from "../services/api.js";
import { ReportPanel } from "../components/ReportPanel.jsx";

export default function ReportDetail() {
  const { id } = useParams();
  const [report, setReport] = useState(null);

  useEffect(() => {
    fetchReport(id).then(setReport).catch(() => toast.error("Report not found"));
  }, [id]);

  return <div className="space-y-6">{report && <ReportPanel report={report} />}</div>;
}
