const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Stock definitions with individual volatilities
const STOCKS = {
  AAPL: { name: 'Apple Inc.', sector: 'Technology', price: 175.50, prevClose: 172.30, sigma: 0.012 },
  GOOGL: { name: 'Alphabet Inc.', sector: 'Technology', price: 140.25, prevClose: 138.90, sigma: 0.014 },
  MSFT: { name: 'Microsoft Corp.', sector: 'Technology', price: 415.80, prevClose: 412.50, sigma: 0.011 },
  AMZN: { name: 'Amazon.com Inc.', sector: 'Consumer', price: 185.40, prevClose: 183.20, sigma: 0.016 },
  TSLA: { name: 'Tesla Inc.', sector: 'Automotive', price: 245.60, prevClose: 250.10, sigma: 0.028 },
  META: { name: 'Meta Platforms', sector: 'Technology', price: 510.30, prevClose: 505.80, sigma: 0.015 },
  NVDA: { name: 'NVIDIA Corp.', sector: 'Technology', price: 875.40, prevClose: 862.30, sigma: 0.020 },
  JPM: { name: 'JPMorgan Chase', sector: 'Finance', price: 198.70, prevClose: 196.40, sigma: 0.009 },
};

const priceHistory = {};
const orderBooks = {};
const trades = [];
const dailyVolume = {};

const portfolio = {
  cash: 100000,
  positions: {},
  transactions: [],
};

// Initialize historical data (100 points going back 100 seconds)
Object.keys(STOCKS).forEach(ticker => {
  const stock = STOCKS[ticker];
  dailyVolume[ticker] = Math.floor(Math.random() * 5000000 + 1000000);
  priceHistory[ticker] = [];
  const now = Date.now();
  let price = stock.price;
  const history = [];
  for (let i = 100; i >= 0; i--) {
    const jitter = (Math.random() - 0.5) * 2 * stock.sigma * price * 0.1;
    price = Math.max(1, +(price + jitter).toFixed(2));
    history.push({ time: now - i * 2000, price });
  }
  history[history.length - 1].price = stock.price;
  priceHistory[ticker] = history;
  orderBooks[ticker] = buildOrderBook(ticker, stock.price);
});

function buildOrderBook(ticker, price) {
  const bids = [];
  const asks = [];
  for (let i = 1; i <= 10; i++) {
    const spread = price * 0.0008 * i;
    bids.push({
      price: +(price - spread).toFixed(2),
      quantity: Math.floor(Math.random() * 4000 + 200),
    });
    asks.push({
      price: +(price + spread).toFixed(2),
      quantity: Math.floor(Math.random() * 4000 + 200),
    });
  }
  return { bids, asks };
}

function simulateTick() {
  const updates = {};

  Object.keys(STOCKS).forEach(ticker => {
    const stock = STOCKS[ticker];
    // Geometric Brownian Motion tick (per-second)
    const sigma = stock.sigma / Math.sqrt(3600);
    const shock = (Math.random() - 0.5) * 2;
    const pct = sigma * shock;
    const newPrice = Math.max(0.01, +(stock.price * (1 + pct)).toFixed(2));

    STOCKS[ticker].price = newPrice;
    dailyVolume[ticker] += Math.floor(Math.random() * 5000 + 500);

    priceHistory[ticker].push({ time: Date.now(), price: newPrice });
    if (priceHistory[ticker].length > 300) priceHistory[ticker].shift();

    orderBooks[ticker] = buildOrderBook(ticker, newPrice);

    const change = +((newPrice - stock.prevClose) / stock.prevClose * 100).toFixed(2);

    updates[ticker] = {
      price: newPrice,
      change,
      volume: dailyVolume[ticker],
      orderBook: {
        bids: orderBooks[ticker].bids.slice(0, 8),
        asks: orderBooks[ticker].asks.slice(0, 8),
      },
    };
  });

  return updates;
}

function broadcast(data) {
  const msg = JSON.stringify(data);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) client.send(msg);
  });
}

// Price update every second
setInterval(() => {
  broadcast({ type: 'PRICE_UPDATE', data: simulateTick() });
}, 1000);

// --- REST API ---

app.get('/api/stocks', (req, res) => {
  const result = {};
  Object.entries(STOCKS).forEach(([ticker, stock]) => {
    result[ticker] = {
      ticker,
      name: stock.name,
      sector: stock.sector,
      price: stock.price,
      prevClose: stock.prevClose,
      change: +((stock.price - stock.prevClose) / stock.prevClose * 100).toFixed(2),
      volume: dailyVolume[ticker],
      history: priceHistory[ticker],
      orderBook: orderBooks[ticker],
    };
  });
  res.json(result);
});

app.get('/api/portfolio', (req, res) => {
  const positions = Object.entries(portfolio.positions).map(([ticker, pos]) => {
    const currentPrice = STOCKS[ticker]?.price || 0;
    const marketValue = +(currentPrice * pos.quantity).toFixed(2);
    const costBasis = pos.avgPrice * pos.quantity;
    const pnl = +(marketValue - costBasis).toFixed(2);
    return {
      ticker,
      name: STOCKS[ticker]?.name || ticker,
      quantity: pos.quantity,
      avgPrice: pos.avgPrice,
      currentPrice,
      marketValue,
      pnl,
      pnlPct: +(pnl / costBasis * 100).toFixed(2),
    };
  });

  const marketValue = positions.reduce((s, p) => s + p.marketValue, 0);
  const totalPnL = positions.reduce((s, p) => s + p.pnl, 0);

  res.json({
    cash: +portfolio.cash.toFixed(2),
    marketValue: +marketValue.toFixed(2),
    totalValue: +(portfolio.cash + marketValue).toFixed(2),
    totalPnL: +totalPnL.toFixed(2),
    positions,
    transactions: portfolio.transactions.slice(-100).reverse(),
  });
});

app.post('/api/orders', (req, res) => {
  const { ticker, orderType, side, quantity, limitPrice } = req.body;

  if (!STOCKS[ticker]) return res.status(400).json({ error: 'Invalid ticker' });
  if (!['market', 'limit'].includes(orderType)) return res.status(400).json({ error: 'Invalid order type' });
  if (!['buy', 'sell'].includes(side)) return res.status(400).json({ error: 'Invalid side' });

  const qty = parseInt(quantity);
  if (!qty || qty <= 0) return res.status(400).json({ error: 'Quantity must be a positive integer' });

  const currentPrice = STOCKS[ticker].price;
  let execPrice;

  if (orderType === 'market') {
    execPrice = currentPrice;
  } else {
    const lp = parseFloat(limitPrice);
    if (!lp || lp <= 0) return res.status(400).json({ error: 'Limit price must be positive' });
    // Simulate immediate execution: limit buy fills at ≤ market, limit sell fills at ≥ market
    if (side === 'buy') {
      execPrice = Math.min(lp, currentPrice);
    } else {
      execPrice = Math.max(lp, currentPrice);
    }
  }

  const total = +(execPrice * qty).toFixed(2);

  if (side === 'buy') {
    if (portfolio.cash < total) {
      return res.status(400).json({
        error: `Insufficient funds. Need $${total.toLocaleString()}, have $${portfolio.cash.toFixed(2)}`,
      });
    }
    portfolio.cash = +(portfolio.cash - total).toFixed(2);

    if (!portfolio.positions[ticker]) {
      portfolio.positions[ticker] = { quantity: 0, avgPrice: 0 };
    }
    const pos = portfolio.positions[ticker];
    const newQty = pos.quantity + qty;
    pos.avgPrice = +((pos.avgPrice * pos.quantity + execPrice * qty) / newQty).toFixed(4);
    pos.quantity = newQty;

  } else {
    const pos = portfolio.positions[ticker];
    if (!pos || pos.quantity < qty) {
      return res.status(400).json({
        error: `Insufficient shares. Have ${pos?.quantity || 0} shares of ${ticker}`,
      });
    }
    portfolio.cash = +(portfolio.cash + total).toFixed(2);
    pos.quantity -= qty;
    if (pos.quantity === 0) delete portfolio.positions[ticker];
  }

  const transaction = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ticker,
    orderType,
    side,
    quantity: qty,
    price: execPrice,
    total,
    timestamp: new Date().toISOString(),
    status: 'filled',
  };

  portfolio.transactions.push(transaction);
  trades.push(transaction);

  broadcast({ type: 'TRADE_EXECUTED', data: transaction });

  res.json({ success: true, transaction, cash: portfolio.cash });
});

app.get('/api/trades', (req, res) => {
  res.json(trades.slice(-50).reverse());
});

// WebSocket connection handler
wss.on('connection', ws => {
  const initData = {};
  Object.entries(STOCKS).forEach(([ticker, stock]) => {
    initData[ticker] = {
      price: stock.price,
      change: +((stock.price - stock.prevClose) / stock.prevClose * 100).toFixed(2),
      volume: dailyVolume[ticker],
      orderBook: {
        bids: orderBooks[ticker].bids.slice(0, 8),
        asks: orderBooks[ticker].asks.slice(0, 8),
      },
    };
  });
  ws.send(JSON.stringify({ type: 'INIT', data: initData }));
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Stock Exchange running on http://localhost:${PORT}`);
});
