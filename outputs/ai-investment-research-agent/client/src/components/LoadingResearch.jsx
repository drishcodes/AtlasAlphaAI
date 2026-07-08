import { motion } from "framer-motion";
import { FiActivity, FiDatabase, FiSearch, FiTrendingUp } from "react-icons/fi";

const steps = [
  ["Validating company", FiSearch],
  ["Fetching financial statements", FiDatabase],
  ["Analyzing sentiment and risk", FiActivity],
  ["Generating recommendation", FiTrendingUp]
];

export function LoadingResearch() {
  return (
    <div className="panel rounded-lg p-6">
      <div className="grid gap-4 md:grid-cols-4">
        {steps.map(([label, Icon], index) => (
          <motion.div
            key={label}
            className="rounded-lg border border-black/10 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5"
            animate={{ opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: index * 0.18 }}
          >
            <Icon className="mb-4 text-2xl text-cobalt" />
            <div className="h-2 w-full rounded bg-slate-200 dark:bg-white/10">
              <div className="h-2 w-2/3 rounded bg-cobalt" />
            </div>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{label}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
