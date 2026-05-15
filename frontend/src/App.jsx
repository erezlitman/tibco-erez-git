import { useState, useEffect, useRef, useCallback } from 'react';
import Header from './components/Header';
import StockList from './components/StockList';
import PriceChart from './components/PriceChart';
import OrderBook from './components/OrderBook';
import TradingPanel from './components/TradingPanel';
import Portfolio from './components/Portfolio';
import TradeHistory from './components/TradeHistory';

const WS_URL = `ws://${window.location.hostname}:3001`;

export default function App() {
  const [stocks, setStocks] = useState({});
  const [selectedTicker, setSelectedTicker] = useState('AAPL');
  const [portfolio, setPortfolio] = useState({
    cash: 100000,
    totalValue: 100000,
    marketValue: 0,
    totalPnL: 0,
    positions: [],
    transactions: [],
  });
  const [connected, setConnected] = useState(false);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState('portfolio');
  const wsRef = useRef(null);
  const reconnectTimer = useRef(null);

  const fetchPortfolio = useCallback(async () => {
    try {
      const res = await fetch('/api/portfolio');
      const data = await res.json();
      setPortfolio(data);
    } catch {}
  }, []);

  const connectWS = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);

    ws.onclose = () => {
      setConnected(false);
      reconnectTimer.current = setTimeout(connectWS, 3000);
    };

    ws.onmessage = e => {
      const msg = JSON.parse(e.data);

      if (msg.type === 'INIT' || msg.type === 'PRICE_UPDATE') {
        setStocks(prev => {
          const next = { ...prev };
          Object.entries(msg.data).forEach(([ticker, update]) => {
            const prevPrice = next[ticker]?.price;
            next[ticker] = {
              ...next[ticker],
              ...update,
              history: msg.type === 'PRICE_UPDATE'
                ? [...(next[ticker]?.history || []).slice(-299), { time: Date.now(), price: update.price }]
                : next[ticker]?.history || [],
              flash: prevPrice != null
                ? update.price > prevPrice ? 'up' : update.price < prevPrice ? 'down' : null
                : null,
            };
          });
          return next;
        });
      }

      if (msg.type === 'TRADE_EXECUTED') {
        fetchPortfolio();
      }
    };
  }, [fetchPortfolio]);

  useEffect(() => {
    // Load initial stock data (including history)
    fetch('/api/stocks')
      .then(r => r.json())
      .then(data => setStocks(data))
      .catch(() => {});

    fetchPortfolio();
    connectWS();

    return () => {
      clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [connectWS, fetchPortfolio]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleOrder = async orderData => {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`${orderData.side.toUpperCase()} ${orderData.quantity} ${orderData.ticker} @ $${data.transaction.price.toFixed(2)} — Filled`, 'success');
        fetchPortfolio();
        return { success: true };
      } else {
        showToast(data.error, 'error');
        return { success: false, error: data.error };
      }
    } catch (err) {
      showToast('Order failed: network error', 'error');
      return { success: false };
    }
  };

  const selectedStock = stocks[selectedTicker];

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-surface">
      <Header
        portfolio={portfolio}
        connected={connected}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar — watchlist */}
        <div className="w-56 flex-shrink-0 border-r border-border overflow-y-auto">
          <StockList
            stocks={stocks}
            selectedTicker={selectedTicker}
            onSelect={setSelectedTicker}
          />
        </div>

        {/* Center — chart + bottom panel */}
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          {/* Chart area */}
          <div className="flex-1 min-h-0 border-b border-border">
            <PriceChart
              ticker={selectedTicker}
              stock={selectedStock}
            />
          </div>

          {/* Bottom tabs */}
          <div className="h-52 flex flex-col flex-shrink-0">
            <div className="flex border-b border-border px-3">
              {['portfolio', 'history'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-xs uppercase tracking-widest transition-colors ${
                    activeTab === tab
                      ? 'text-blue border-b-2 border-blue'
                      : 'text-muted hover:text-text-primary'
                  }`}
                >
                  {tab === 'portfolio' ? 'Portfolio' : 'Trade History'}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto">
              {activeTab === 'portfolio' ? (
                <Portfolio portfolio={portfolio} stocks={stocks} />
              ) : (
                <TradeHistory transactions={portfolio.transactions} />
              )}
            </div>
          </div>
        </div>

        {/* Right panel — order book + trading */}
        <div className="w-72 flex-shrink-0 border-l border-border flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto border-b border-border">
            <OrderBook
              ticker={selectedTicker}
              orderBook={selectedStock?.orderBook}
              currentPrice={selectedStock?.price}
            />
          </div>
          <div className="flex-shrink-0">
            <TradingPanel
              ticker={selectedTicker}
              stock={selectedStock}
              portfolio={portfolio}
              onOrder={handleOrder}
            />
          </div>
        </div>
      </div>

      {/* Toast notification */}
      {toast && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-lg text-sm font-medium shadow-xl border transition-all ${
            toast.type === 'success'
              ? 'bg-green-dim border-green text-green'
              : 'bg-red-dim border-red text-red'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
