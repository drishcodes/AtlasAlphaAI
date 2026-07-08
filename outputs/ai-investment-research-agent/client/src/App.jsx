import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { Sidebar } from "./components/layout/Sidebar.jsx";
import { Topbar } from "./components/layout/Topbar.jsx";
import { LoadingResearch } from "./components/LoadingResearch.jsx";

const Home = lazy(() => import("./pages/Home.jsx"));
const Research = lazy(() => import("./pages/Research.jsx"));
const Reports = lazy(() => import("./pages/Reports.jsx"));
const ReportDetail = lazy(() => import("./pages/ReportDetail.jsx"));
const Compare = lazy(() => import("./pages/Compare.jsx"));
const Watchlist = lazy(() => import("./pages/Watchlist.jsx"));
const Settings = lazy(() => import("./pages/Settings.jsx"));

export default function App() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(79,140,255,0.16),transparent_28%),linear-gradient(135deg,#eef3f8,#f8fafc)] dark:bg-[radial-gradient(circle_at_top_left,rgba(98,217,165,0.12),transparent_30%),linear-gradient(135deg,#10151f,#171b25)]">
      <Sidebar />
      <Topbar />
      <main className="px-4 py-5 lg:ml-72 lg:px-8">
        <Suspense fallback={<LoadingResearch />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/research" element={<Research />} />
            <Route path="/watchlist" element={<Watchlist />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/reports/:id" element={<ReportDetail />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
