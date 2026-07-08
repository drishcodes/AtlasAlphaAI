# AI Investment Research Agent

A production-oriented MERN application that researches public companies with a modular LangGraph workflow and returns an explainable `Invest`, `Hold`, or `Avoid` recommendation.

## Highlights

- React + Vite + Tailwind fintech dashboard with charts, gauges, markdown report rendering, search history, bookmarks, exports, and comparison mode.
- Express + MongoDB API with validation, Helmet, CORS, rate limiting, structured logging, retries, caching, and centralized error handling.
- LangGraph workflow with independent LangChain tools for company research, financial statements, price data, news, Tavily search, sentiment, risk, analyst ratings, and recommendation generation.
- LangSmith-compatible tracing through standard `LANGCHAIN_TRACING_V2`, `LANGCHAIN_API_KEY`, and `LANGCHAIN_PROJECT` environment variables.
- Runs without paid keys using deterministic demo data; add API keys to switch to live data.

## Quick Start

```bash
npm install
npm run dev
```

Client: http://localhost:5173  
Server: http://localhost:8080

Copy `.env.example` to `.env` and add keys for live data. MongoDB is optional for local demos; if unavailable the API continues with in-memory behavior.

## API

- `POST /api/research` with `{ "company": "Tesla" }`
- `POST /api/compare` with `{ "left": "Apple", "right": "Microsoft" }`
- `POST /api/chat` with `{ "reportId": "...", "question": "Why Hold?" }`
- `GET /api/reports`
- `GET /api/reports/:id`
- `PATCH /api/reports/:id/bookmark`

## Docker

```bash
docker compose up --build
```

## Project Structure

```text
client/       React dashboard
server/       Express API, LangGraph agent, tools, services, models
docker-compose.yml
```

This is research software, not financial advice. Validate all outputs before making investment decisions.
