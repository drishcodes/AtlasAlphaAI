# 🚀 AI Investment Research Agent

A production-grade, full-stack MERN application that performs deep, agentic research on public companies using a modular LangGraph workflow. It gathers financial data, recent news, stock price technicals, analyst ratings, and web/SEC data, computing a detailed report and returning an explainable `Invest`, `Hold`, or `Avoid` recommendation.

---

## 📋 Table of Contents
- [Overview — What it does](#overview--what-it-does)
- [How to run it — setup and run steps](#how-to-run-it--setup-and-run-steps)
- [How it works — approach and architecture](#how-it-works--approach-and-architecture)
- [Key decisions & trade-offs — what was chosen and why, and what was left out](#key-decisions--trade-offs--what-was-chosen-and-why-and-what-was-left-out)
- [Example runs — agent's output on a few companies](#example-runs--agents-output-on-a-few-companies)
- [What would be improved with more time](#what-would-be-improved-with-more-time)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Testing](#testing)

---

## 🔍 Overview — What it does
This application is designed to act as an autonomous AI financial analyst. By entering a company name or stock symbol, the system orchestrates a multi-step research pipeline to:
1. **Resolve Stock Symbol**: Find the correct global stock ticker (e.g. `MARUTI.NS` for Maruti Suzuki, `UBER` for Uber Technologies).
2. **Harvest Financials**: Gather annual revenue, net income, cash flows, key ratios (P/E, Debt-to-Equity, current ratio, quick ratio, ROE, ROA, margins), and analyst price trends.
3. **Sentiment Analysis**: Analyze real-time news articles and web content for bullish/bearish indicators.
4. **Evaluate Risk Profile**: Assess risk factors across market volatility, valuation multiples, and financial leverage.
5. **Compute Quantitative Ratings**: Rate stock posture across fundamentals, growth, profitability, valuation, sentiment, and momentum.
6. **Generate Comprehensive Markdown Reports**: Build a deep investment thesis report detailing a bull case, bear case, SWOT analysis, and final recommendation.

The application operates in **two modes**:
- **Deterministic Demo Mode**: Runs instantly out-of-the-box with high-fidelity simulated/mock data (no paid API keys required).
- **Live Production Mode**: Connects to OpenAI, Financial Modeling Prep (FMP), Finnhub, NewsAPI, GNews, and Tavily to ingest and analyze real-time market data.

---

## ⚙️ How to run it — setup and run steps

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18+ recommended)
*   [MongoDB](https://www.mongodb.com/) (Optional; the local server automatically falls back to an in-memory database if MongoDB is not running)

### Setup Steps
1. **Navigate to the workspace**:
   ```bash
   cd outputs/ai-investment-research-agent
   ```
2. **Configure Environment Variables**:
   Copy `.env.example` to `.env` in the project root:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and fill in the required API keys to enable live data. If left blank, the application operates in demo mode.
   
   *Required Keys for Live Production mode:*
   - `OPENAI_API_KEY`: For the LangGraph narrative generator.
   - `TAVILY_API_KEY`: Search engine fallback to resolve tickers and extract company summaries.
   - `FINNHUB_API_KEY`: Real-time stock quotes, analyst ratings, and symbol search.
   - `FMP_API_KEY` & `FMP_ENABLED=true`: Standard financial statement inputs.

3. **Install Dependencies**:
   This project uses npm workspaces. You can install both client and server dependencies with a single command from the project root:
   ```bash
   npm install
   ```

### Run Steps
Start both the React client development server and the Express backend server concurrently:
```bash
npm run dev
```
- **Client Access**: [http://localhost:5173](http://localhost:5173) (falls back to `5174` if `5173` is occupied)
- **Server API**: [http://localhost:8080](http://localhost:8080) (falls back to `8085` if `8080` is occupied)

### Docker Setup
To spin up client, server, and MongoDB containers concurrently:
```bash
docker compose up --build
```
Access the client dashboard at [http://localhost:5173](http://localhost:5173).

---

## 🏗️ How it works — approach and architecture

The system follows a modular, node-based orchestration approach utilizing **LangGraph** (powered by LangChain) and **React**.

```mermaid
graph TD
    START([Start]) --> validateCompany[1. Validate Company Input]
    validateCompany --> getStockSymbol[2. Get Stock Symbol & Profile]
    getStockSymbol --> fetchFinancialStatements[3. Fetch Financial Statements, Ratios & Ownership]
    fetchFinancialStatements --> fetchStockPrice[4. Fetch Latest Stock Price & Technicals]
    fetchStockPrice --> fetchAnalystRatings[5. Fetch Analyst Ratings]
    fetchAnalystRatings --> fetchLatestNews[6. Fetch Latest News]
    fetchLatestNews --> fetchSecFilingsAndSearchWeb[7. Fetch SEC Filings & Web Search]
    fetchSecFilingsAndSearchWeb --> analyzeSentiment[8. Analyze News & Social Sentiment]
    analyzeSentiment --> analyzeRisks[9. Analyze Investment Risks]
    analyzeRisks --> analyzeFactors[10. Compute Factor Scores]
    analyzeFactors --> generateFinalRecommendation[11. Generate Recommendation & Markdown Report]
    generateFinalRecommendation --> END([End])
```

### Architectural Approach
1. **Graph State Management**: The graph defines a `ResearchState` state object containing nodes for company data, financials, ratios, stock price, sentiment, risk, and report markdown.
2. **Symbol Resolution Fallback (Tavily)**: Traditional search APIs fail on international tickers or name variations. If standard APIs (FMP/Finnhub/Alpha Vantage) fail to resolve a stock symbol, a Tavily Search Fallback queries the web for the company's ticker and uses regex parsing to extract it (e.g. resolving Maruti to `MARUTI.NS`). This allows the application to search for and evaluate any globally listed company.
3. **Resilient Data Gathering**: If external APIs fail or are rate-limited, the system falls back to high-fidelity mock data structures for balance sheets and ratios, ensuring execution continuity.
4. **Description Enrichment**: Finnhub profiles lack business descriptions. The backend intercepts Finnhub profile resolution and runs a Tavily search to extract a rich, real-world business overview (e.g. for Uber), overriding generic text.
5. **Decoupled LLM Evaluation**: The narrative generation is separated from quantitative evaluations. If the LLM provider fails (e.g., due to a `429 InsufficientQuotaError` rate limit), the graph handles it silently, logging the error in an admin trace while displaying a clean deterministic factor report fallback to the user.

---

## 🧠 Key decisions & trade-offs — what was chosen and why, and what was left out

### What We Chose & Why:
*   **LangGraph for Orchestration**: Chosen over an autonomous agent framework (like CrewAI or AutoGen) to guarantee strict execution structure. Linear nodes compile data inputs predictably, ensuring repeatable, auditable reports.
*   **Dual Mode Architecture (Demo / Live)**: Allowed development and local testing without incurring high API costs or requiring complex keys setups.
*   **Web Search Fallbacks (Tavily + Parsing)**: We chose to route missing ticker and overview queries through Tavily + custom regex parsers instead of defaulting to error blocks. This keeps the application highly general and robust for non-US markets.
*   **Graceful API Degradation**: If third-party APIs throw auth or quota errors, the code registers them in the background state but does not crash the client dashboard.

### What We Left Out & Why:
*   **Real-time Websockets**: We avoided real-time streaming price channels in favor of REST polling. Real-time updates would increase frontend state complexity and exhaust API limits quickly without adding long-term research value.
*   **Multi-Agent Discussion Loops**: We opted not to implement dynamic agent debate loops. While debates can yield interesting edge-cases, they increase latency, hallucination risk, and API costs. A structured factor scoring system provides clearer explainability.

---

## 📝 Example runs — agent's output on a few companies

Below are examples of how the backend resolves and enriches profiles for different stocks under different API constraints:

### 1. Uber Technologies Inc (`UBER`) — Profile Enrichment
- **Source**: Finnhub API (successfully resolved ticker `UBER`).
- **Enrichment**: Since Finnhub lacks business descriptions, the backend queried Tavily and successfully extracted a rich business summary.
- **Output Profile**:
  ```json
  {
    "ticker": "UBER",
    "name": "Uber Technologies Inc",
    "exchange": "NEW YORK STOCK EXCHANGE, INC.",
    "industry": "Road & Rail",
    "sector": "Road & Rail",
    "country": "US",
    "marketCapitalization": 151733546272.87616,
    "description": "Uber Technologies Inc (Uber) is a technology platform that leverages a vast network and advanced technology to facilitate movement from one place to another. It offers services such as ridesharing, delivery, and freight logistics..."
  }
  ```

### 2. Maruti Suzuki (`MARUTI.NS`) — Stock Ticker & Profile Resolution
- **Source**: FMP/Finnhub search endpoints did not return metadata. The Tavily search resolved the ticker.
- **Output Profile**:
  ```json
  {
    "ticker": "MARUTI.NS",
    "name": "Maruti Suzuki",
    "exchange": "NS",
    "industry": "Auto Manufacturers",
    "sector": "Consumer Cyclical",
    "country": "India",
    "description": "Maruti Suzuki India Limited is a leading automobile manufacturer in India and a subsidiary of Suzuki Motor Corporation of Japan. Some key points: 1) Maruti Suzuki was incorporated in 1981 and began production in 1983..."
  }
  ```

---

## 📂 Project Structure

```text
├── outputs/ai-investment-research-agent/
│   ├── client/                  # React (Vite + Tailwind CSS + Recharts)
│   │   ├── src/                 # Dashboard components, pages, services, hooks
│   │   └── package.json
│   ├── server/                  # Node.js Express API & LangGraph Server
│   │   ├── src/
│   │   │   ├── ai/              # LangGraph definitions, tools, and prompts
│   │   │   ├── config/          # Database, logger, and environment configs
│   │   │   ├── models/          # MongoDB schemas (Report)
│   │   │   ├── routes/          # Express route controllers
│   │   │   └── services/        # Third-party APIs (FMP, Finnhub, news, Tavily)
│   │   ├── tests/               # Backend tests (vitest + supertest)
│   │   └── package.json
│   ├── docker-compose.yml       # Docker services configuration
│   ├── package.json             # Root monorepo configuration (npm workspaces)
│   └── .env.example             # Template for env variables
└── .gitignore                   # Excludes dependencies, configs, and logs
```

---

## 📡 API Reference

### 1. Research Company
*   **Endpoint**: `POST /api/research`
*   **Payload**: `{ "company": "Apple" }`
*   **Response**: Returns the compiled research report, metrics, factor scores, and the structured state.

### 2. Compare Companies
*   **Endpoint**: `POST /api/compare`
*   **Payload**: `{ "left": "Apple", "right": "Microsoft" }`
*   **Response**: Side-by-side metric comparison, charts data, and dual factor analysis.

### 3. Report Chat
*   **Endpoint**: `POST /api/chat`
*   **Payload**: `{ "reportId": "<mongodb_id>", "question": "Explain the major valuation risk." }`
*   **Response**: Contextual response explaining details within the specified report.

### 4. Fetch All Reports
*   **Endpoint**: `GET /api/reports`
*   **Response**: Paginated list of research history and bookmarks.

### 5. Bookmark Report
*   **Endpoint**: `PATCH /api/reports/:id/bookmark`
*   **Response**: Updates the bookmark status of the specified report.

---

## 🧪 Testing

To run the server unit and integration tests (powered by `vitest` and `supertest`):

```bash
npm run test
```

---

## 🔮 What would be improved with more time

1. **Alternative Financial Statement APIs**: Integrate free APIs like SEC Edgar RSS feeds or Yahoo Finance scraping to populate statement metrics for international stocks, reducing reliance on premium FMP keys.
2. **Multi-Agent Debate Framework**: Build specialized LangGraph sub-agents (e.g., Risk Analyst, Valuation Expert, Technical Chartist) that evaluate companies independently and assemble reports collaboratively.
3. **Interactive Time-Range Charting**: Support client-side charts that dynamically fetch and plot stock prices across custom ranges (e.g., 1M, 6M, 1Y, 5Y).
4. **Security & Auth System**: Implement JWT-based user login, session management, and report permission rules.

---

## ⚠️ Disclaimer

This software is developed for research and educational purposes only. It is **not** financial advice. Always verify all AI-generated research outputs and consult a certified financial advisor before making actual investment decisions.
