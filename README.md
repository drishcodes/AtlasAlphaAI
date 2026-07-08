# 🚀 AI Investment Research Agent

A production-grade, full-stack MERN application that performs deep, agentic research on public companies using a modular LangGraph workflow. It gathers financial data, recent news, stock price technicals, analyst ratings, and web/SEC data, computing a detailed report and returning an explainable `Invest`, `Hold`, or `Avoid` recommendation.

The application operates in **two modes**:
1. **Deterministic Demo Mode**: Runs instantly out-of-the-box with high-fidelity simulated/mock data (no paid API keys required).
2. **Live Production Mode**: Connects to OpenAI, Financial Modeling Prep (FMP), Finnhub, NewsAPI, GNews, and Tavily to ingest and analyze real-time market data.

---

## 📊 Features & Capabilities

### 💻 Frontend Dashboard (`client/`)
*   **Interactive Fintech Analytics**: Sleek modern dashboard featuring real-time financial health gauges, stock charts, and factor score breakdowns.
*   **Comparison Mode**: Evaluate two companies side-by-side (e.g., Apple vs. Microsoft) to compare growth, margins, and valuation.
*   **Interactive Chat Overlay**: Ask follow-up questions about a research report (e.g., *"Why is the recommendation Hold?"*) with contextual chat.
*   **Report Management**: Full support for report search, bookmarking, and deletion, persisted to MongoDB.
*   **PDF & Image Export**: High-quality exports of the analysis dashboard and full markdown reports to PDF using `jspdf` and `html2canvas`.
*   **Rich Markdown Rendering**: Clean display of the generated investment thesis with highlights, lists, and tables.

### ⚙️ Backend API & Agent (`server/`)
*   **Express API**: Form validation with `express-validator`, helmet headers, CORS, compression, and global rate limiting.
*   **LangGraph Orchestration**: Orchestrates 11 distinct research nodes to execute structured agentic research.
*   **LangSmith Tracing**: Integrated tracing via `LANGCHAIN_TRACING_V2` to debug and optimize prompts and tool execution.
*   **Robust Services**: Structured logging with `pino` & `pino-pretty`, automatic API retries, and high-performance memory caching via `node-cache`.
*   **Flexible MongoDB Store**: Persists research profiles, bookmarks, and reports (gracefully falls back to in-memory store if MongoDB is offline).

---

## 🏗️ LangGraph Workflow Architecture

The core of the research agent is a deterministic LangGraph StateGraph that systematically moves through the following stages:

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
    
    style START fill:#4CAF50,stroke:#388E3C,stroke-width:2px,color:#fff
    style END fill:#F44336,stroke:#D32F2F,stroke-width:2px,color:#fff
    style generateFinalRecommendation fill:#2196F3,stroke:#1976D2,stroke-width:2px,color:#fff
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

## 🚀 Quick Start (Local Setup)

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18+ recommended)
*   [MongoDB](https://www.mongodb.com/) (Optional, local demo works in-memory if MongoDB is not running)

### 1. Clone the repository and navigate to the project directory
```bash
cd outputs/ai-investment-research-agent
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the project root:
```bash
cp .env.example .env
```
Open `.env` and fill in API keys if you want to run with live data. Otherwise, leave them blank to use high-fidelity simulated/mock data.

### 3. Install Dependencies
This project uses npm workspaces. You can install all client and server dependencies with a single command from the project directory:
```bash
npm install
```

### 4. Run the Application
Start both the React client development server and the Express backend server concurrently:
```bash
npm run dev
```

*   **Client URL**: [http://localhost:5173](http://localhost:5173)
*   **Server URL**: [http://localhost:8080](http://localhost:8080)

---

## 🐳 Docker Deployment

To spin up the entire application, including the React frontend, Express API server, and a dedicated MongoDB container:

```bash
docker compose up --build
```

Access the dashboard at [http://localhost:5173](http://localhost:5173).

---

## 🔧 Environment Variables

| Variable | Description | Live Resource |
| :--- | :--- | :--- |
| `NODE_ENV` | Environment mode (`development` / `production`). | Internal |
| `PORT` | Backend server port (Default: `8080`). | Internal |
| `CLIENT_URL` | Frontend URL allowed by CORS (Default: `http://localhost:5173`). | Internal |
| `MONGODB_URI` | Connection URI for MongoDB. Falls back to in-memory database if blank. | MongoDB |
| `OPENAI_API_KEY` | OpenAI credential for LangGraph recommendation engine. | [OpenAI API Keys](https://platform.openai.com/) |
| `OPENAI_MODEL` | OpenAI model target (Default: `gpt-4.1-mini`). | OpenAI |
| `LANGCHAIN_TRACING_V2` | Set to `true` to trace model activity in LangSmith. | LangSmith |
| `LANGCHAIN_API_KEY` | LangSmith access token. | [LangSmith](https://smith.langchain.com/) |
| `LANGCHAIN_PROJECT` | LangSmith project name (Default: `ai-investment-research-agent`). | LangSmith |
| `FINNHUB_API_KEY` | Financial data source for real-time prices & technicals. | [Finnhub](https://finnhub.io/) |
| `FMP_API_KEY` | Financial Modeling Prep key for income, cash flows, and balance sheets. | [FMP](https://site.financialmodelingprep.com/) |
| `FMP_ENABLED` | Set to `true` if you have a valid premium FMP key. | FMP |
| `ALPHA_VANTAGE_API_KEY` | Alternative stock price and technical indicator source. | [Alpha Vantage](https://www.alphavantage.co/) |
| `NEWS_API_KEY` | News source for real-time sentiment analysis. | [NewsAPI](https://newsapi.org/) |
| `GNEWS_API_KEY` | Backup news source. | [GNews](https://gnews.io/) |
| `TAVILY_API_KEY` | Real-time web/SEC filings search engine. | [Tavily](https://tavily.com/) |
| `JWT_SECRET` | Secret key used for session signing and API requests. | Internal |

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

## ⚠️ Disclaimer

This software is developed for research and educational purposes only. It is **not** financial advice. Always verify all AI-generated research outputs and consult a certified financial advisor before making actual investment decisions.
