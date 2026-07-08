import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowRight, FiDatabase, FiShield, FiZap } from "react-icons/fi";

export default function Home() {
  return (
    <div className="space-y-6">
      <section className="grid min-h-[58vh] items-center gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <p className="text-sm uppercase tracking-[0.35em] text-cobalt">LangGraph equity analyst</p>
          <h1 className="max-w-4xl text-4xl font-black leading-tight md:text-6xl">AI investment research that explains every recommendation.</h1>
          <p className="max-w-2xl text-lg text-slate-600 dark:text-slate-300">
            Research any public company with fundamentals, valuation, sentiment, technicals, risk scoring, analyst context, SEC/web search, and a final Invest, Hold, or Avoid decision.
          </p>
          <Link className="primary-button w-fit" to="/research">
            Start Research <FiArrowRight />
          </Link>
        </motion.div>

        <div className="panel rounded-lg p-5">
          <div className="grid gap-4">
            {[
              ["Graph workflow", "Every node is traced with timing, outputs, and errors.", FiZap],
              ["Multi-source data", "Financial APIs, news, Tavily search, SEC context, and demo fallback.", FiDatabase],
              ["Production posture", "Helmet, rate limits, validation, caching, retries, Docker, and tests.", FiShield]
            ].map(([title, body, Icon]) => (
              <div key={title} className="rounded-lg border border-black/10 p-4 dark:border-white/10">
                <Icon className="mb-3 text-2xl text-mint" />
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
