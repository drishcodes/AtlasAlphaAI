import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import toast from "react-hot-toast";
import { FiCopy, FiDownload, FiFileText, FiMessageCircle, FiSend, FiShare2 } from "react-icons/fi";
import { downloadJson, downloadMarkdown, exportPdf } from "../utils/exporters.js";
import { askFollowUp } from "../services/api.js";

const markdownComponents = {
  h1: ({ children }) => <h1 className="mb-5 border-b border-black/10 pb-4 text-3xl font-black leading-tight dark:border-white/10">{children}</h1>,
  h2: ({ children }) => <h2 className="mt-8 rounded-lg bg-ink px-4 py-3 text-xl font-bold text-white dark:bg-white dark:text-ink">{children}</h2>,
  h3: ({ children }) => <h3 className="mt-6 text-base font-bold text-cobalt">{children}</h3>,
  p: ({ children }) => <p className="mt-3 leading-7 text-slate-700 dark:text-slate-200">{children}</p>,
  ul: ({ children }) => <ul className="mt-3 grid gap-2">{children}</ul>,
  li: ({ children }) => <li className="rounded-lg border border-black/10 bg-white/70 px-4 py-3 text-sm leading-6 dark:border-white/10 dark:bg-white/5">{children}</li>,
  strong: ({ children }) => <strong className="font-bold text-ink dark:text-white">{children}</strong>,
  a: ({ href, children }) => (
    <a className="font-semibold text-cobalt underline-offset-4 hover:underline" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  ),
  hr: () => <hr className="my-6 border-black/10 dark:border-white/10" />
};

const chatMarkdownComponents = {
  h2: ({ children }) => <h2 className="mb-3 text-base font-black text-ink dark:text-white">{children}</h2>,
  h3: ({ children }) => <h3 className="mt-4 text-sm font-bold text-cobalt">{children}</h3>,
  p: ({ children }) => <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">{children}</p>,
  ul: ({ children }) => <ul className="mt-3 space-y-2">{children}</ul>,
  li: ({ children }) => <li className="rounded-lg bg-black/5 px-3 py-2 text-sm leading-6 dark:bg-white/10">{children}</li>,
  strong: ({ children }) => <strong className="font-bold text-ink dark:text-white">{children}</strong>,
  hr: () => <hr className="my-4 border-black/10 dark:border-white/10" />
};

const promptSuggestions = [
  "Why did you recommend Hold?",
  "What risks matter most?",
  "Explain the PE ratio.",
  "What is the short-term technical view?"
];

function toneForRecommendation(recommendation) {
  if (recommendation === "Invest") return "bg-mint text-ink";
  if (recommendation === "Avoid") return "bg-coral text-white";
  return "bg-amber text-ink";
}

export function ReportPanel({ report }) {
  const reportRef = useRef(null);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [asking, setAsking] = useState(false);

  if (!report) return null;
  const state = report.state || {};

  async function copyReport() {
    await navigator.clipboard.writeText(report.reportMarkdown);
    toast.success("Report copied");
  }

  async function shareReport() {
    await navigator.clipboard.writeText(`${window.location.origin}/reports/${report._id}`);
    toast.success("Share link copied");
  }

  async function submitQuestion(event) {
    event.preventDefault();
    if (!question.trim()) return;
    const nextQuestion = question.trim();
    setMessages((items) => [...items, { role: "user", content: nextQuestion }]);
    setQuestion("");
    setAsking(true);
    try {
      const answer = await askFollowUp(report._id, nextQuestion);
      setMessages((items) => [...items, { role: "assistant", content: answer }]);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not answer follow-up");
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <article ref={reportRef} className="panel rounded-lg p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-widest text-cobalt">{state.ticker}</p>
            <h2 className="text-2xl font-bold">{report.company}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className={`rounded-lg px-3 py-1.5 text-xs font-black uppercase tracking-wider ${toneForRecommendation(report.recommendation)}`}>
                {report.recommendation}
              </span>
              <span className="rounded-lg border border-black/10 px-3 py-1.5 text-xs font-semibold dark:border-white/10">
                {report.confidenceScore}% confidence
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="icon-button" title="Copy report" onClick={copyReport}><FiCopy /></button>
            <button className="icon-button" title="Export PDF" onClick={() => exportPdf(reportRef.current, `${report.company}-report.pdf`)}><FiDownload /></button>
            <button className="icon-button" title="Export Markdown" onClick={() => downloadMarkdown(`${report.company}.md`, report.reportMarkdown)}><FiFileText /></button>
            <button className="icon-button" title="Download JSON" onClick={() => downloadJson(`${report.company}.json`, report)}><FiDownload /></button>
            <button className="icon-button" title="Share report" onClick={shareReport}><FiShare2 /></button>
          </div>
        </div>
        <div className="space-y-2">
          <ReactMarkdown components={markdownComponents}>{report.reportMarkdown}</ReactMarkdown>
        </div>
      </article>

      <aside className="space-y-4">
        <div className="metric-card">
          <h3 className="font-semibold">Agent Trace</h3>
          <div className="mt-4 space-y-3">
            {(state.trace || []).map((step, index) => (
              <div key={`${step.node}-${index}`} className="rounded-lg border border-black/10 p-3 text-sm dark:border-white/10">
                <div className="flex items-center justify-between gap-3">
                  <span>{step.node}</span>
                  <span className="text-cobalt">{step.executionTimeMs}ms</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form className="metric-card" onSubmit={submitQuestion}>
          <div className="flex items-center gap-2">
            <FiMessageCircle className="text-cobalt" />
            <h3 className="font-semibold">Ask Follow-up</h3>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {promptSuggestions.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="rounded-lg border border-black/10 px-3 py-2 text-left text-xs text-slate-600 transition hover:border-cobalt hover:text-cobalt dark:border-white/10 dark:text-slate-300"
                onClick={() => setQuestion(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="mt-4 max-h-[520px] space-y-3 overflow-auto pr-1">
            {messages.length === 0 && (
              <div className="rounded-lg bg-black/5 p-4 text-sm leading-6 text-slate-600 dark:bg-white/10 dark:text-slate-300">
                Ask about the recommendation, valuation, risk, sentiment, or technical indicators. Answers use the saved report context.
              </div>
            )}
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={message.role === "user" ? "ml-8 rounded-lg bg-cobalt p-3 text-sm text-white" : "mr-2 rounded-lg border border-black/10 bg-white/80 p-4 text-sm dark:border-white/10 dark:bg-white/10"}>
                {message.role === "assistant" ? (
                  <ReactMarkdown components={chatMarkdownComponents}>{message.content}</ReactMarkdown>
                ) : (
                  message.content
                )}
              </div>
            ))}
            {asking && <div className="rounded-lg border border-black/10 p-3 text-sm text-slate-500 dark:border-white/10 dark:text-slate-300">Analyzing the saved report...</div>}
          </div>

          <div className="mt-4 flex gap-2">
            <textarea className="input min-h-20" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a follow-up question" />
            <button className="primary-button self-stretch px-3" disabled={asking || !question.trim()} title="Send">
              <FiSend />
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
