export default function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-cobalt">Settings</p>
        <h1 className="text-3xl font-bold">Environment & Providers</h1>
      </div>
      <div className="panel rounded-lg p-5">
        <div className="grid gap-4 md:grid-cols-2">
          {[
            ["OpenAI", "OPENAI_API_KEY"],
            ["LangSmith", "LANGCHAIN_API_KEY"],
            ["Financial Modeling Prep", "FMP_API_KEY"],
            ["Finnhub", "FINNHUB_API_KEY"],
            ["NewsAPI", "NEWS_API_KEY"],
            ["Tavily", "TAVILY_API_KEY"]
          ].map(([name, key]) => (
            <div key={key} className="rounded-lg border border-black/10 p-4 dark:border-white/10">
              <h2 className="font-semibold">{name}</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">Configure `{key}` on the server to enable live provider calls.</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
