import { motion } from "framer-motion";

export function ScoreGauge({ label, value = 0, tone = "mint" }) {
  const angle = Math.max(0, Math.min(100, value)) * 1.8;
  const color = tone === "coral" ? "#ff7a66" : tone === "amber" ? "#f6c85f" : "#62d9a5";

  return (
    <div className="metric-card">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-300">{label}</p>
        <strong className="text-lg">{value}%</strong>
      </div>
      <div className="relative mx-auto h-24 w-48 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-48 rounded-full border-[18px] border-slate-200 dark:border-white/10" />
        <motion.div
          className="absolute inset-x-0 top-0 h-48 rounded-full border-[18px] border-transparent"
          style={{ borderTopColor: color, borderLeftColor: color, transform: `rotate(${angle - 180}deg)` }}
          initial={{ rotate: -180 }}
          animate={{ rotate: angle - 180 }}
        />
        <div className="absolute bottom-0 left-1/2 h-1 w-20 origin-left rounded-full bg-ink dark:bg-white" style={{ transform: `rotate(${angle - 180}deg)` }} />
      </div>
    </div>
  );
}
