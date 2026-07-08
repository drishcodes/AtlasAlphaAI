import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 120000
});

export async function researchCompany(company) {
  const { data } = await api.post("/research", { company });
  return data.report;
}

export async function compareCompanies(left, right) {
  const { data } = await api.post("/compare", { left, right });
  return data.comparison;
}

export async function fetchReports() {
  const { data } = await api.get("/reports");
  return data.reports;
}

export async function fetchReport(id) {
  const { data } = await api.get(`/reports/${id}`);
  return data.report;
}

export async function toggleBookmark(id) {
  const { data } = await api.patch(`/reports/${id}/bookmark`);
  return data.report;
}

export async function askFollowUp(reportId, question) {
  const { data } = await api.post("/chat", { reportId, question });
  return data.answer;
}
