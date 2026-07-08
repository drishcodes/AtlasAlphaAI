import { FiPlus, FiStar } from "react-icons/fi";

const items = ["TSLA", "AAPL", "MSFT", "NVDA", "AMD"];

export default function Watchlist() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-cobalt">Portfolio</p>
          <h1 className="text-3xl font-bold">Watchlist</h1>
        </div>
        <button className="primary-button"><FiPlus /> Add</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {items.map((ticker, index) => (
          <div key={ticker} className="metric-card">
            <FiStar className="mb-4 text-amber" />
            <p className="text-sm text-slate-500 dark:text-slate-300">Tracked equity</p>
            <h2 className="text-2xl font-bold">{ticker}</h2>
            <p className="mt-3 text-sm text-mint">Alert threshold {8 + index}%</p>
          </div>
        ))}
      </div>
    </div>
  );
}
