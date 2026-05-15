# TradeX — Stock Exchange Simulator

A full-stack real-time stock exchange simulator built with React + Node.js.

## Features

- **Live price simulation** — 8 stocks with geometric Brownian motion (GBM) price movements, updated every second via WebSocket
- **Interactive price charts** — Area chart with full price history, prev-close reference line
- **Order book** — Live bid/ask depth with visual depth bars
- **Trading engine** — Market and limit orders with portfolio P&L tracking
- **Portfolio dashboard** — Positions, unrealized P&L, cost basis tracking
- **Trade history** — Complete execution log with timestamps
- **$100,000 starting capital** — Paper trading with full order validation

## Stocks

| Ticker | Company | Volatility |
|--------|---------|-----------|
| AAPL | Apple Inc. | Low |
| GOOGL | Alphabet Inc. | Low-Medium |
| MSFT | Microsoft Corp. | Low |
| AMZN | Amazon.com | Medium |
| TSLA | Tesla Inc. | High |
| META | Meta Platforms | Medium |
| NVDA | NVIDIA Corp. | Medium-High |
| JPM | JPMorgan Chase | Low |

## Getting Started

```bash
# Install all dependencies
npm run install:all

# Run both backend and frontend in development mode
npm run dev
```

- Backend API: http://localhost:3001
- Frontend: http://localhost:5173

## Architecture

```
├── backend/          # Node.js + Express + WebSocket server
│   └── server.js     # Price simulation, order matching, REST API
└── frontend/         # React + Vite + Tailwind + Recharts
    └── src/
        ├── App.jsx
        └── components/
            ├── Header.jsx       # Account summary bar
            ├── StockList.jsx    # Watchlist sidebar
            ├── PriceChart.jsx   # Recharts area chart
            ├── OrderBook.jsx    # Live bid/ask depth
            ├── TradingPanel.jsx # Order entry form
            ├── Portfolio.jsx    # Positions table
            └── TradeHistory.jsx # Execution history
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/stocks | All stocks with prices and history |
| GET | /api/portfolio | Portfolio positions and P&L |
| POST | /api/orders | Place buy/sell order |
| GET | /api/trades | Recent trade executions |

WebSocket: `ws://localhost:3001` — broadcasts `PRICE_UPDATE` every second and `TRADE_EXECUTED` on fills.
