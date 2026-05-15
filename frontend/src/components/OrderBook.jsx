export default function OrderBook({ ticker, orderBook, currentPrice }) {
  if (!orderBook) {
    return (
      <div className="p-3 text-muted text-xs text-center">Loading order book...</div>
    );
  }

  const { bids = [], asks = [] } = orderBook;

  const allQtys = [...bids.map(b => b.quantity), ...asks.map(a => a.quantity)];
  const maxQty = Math.max(...allQtys, 1);

  const spread = asks.length && bids.length
    ? (asks[0].price - bids[0].price).toFixed(2)
    : '—';
  const spreadPct = asks.length && bids.length
    ? ((asks[0].price - bids[0].price) / bids[0].price * 100).toFixed(3)
    : '—';

  // Asks sorted descending (highest first, lowest ask at bottom closest to spread)
  const displayAsks = [...asks].sort((a, b) => b.price - a.price);

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-border flex justify-between items-center flex-shrink-0">
        <span className="text-xs uppercase tracking-widest text-muted">Order Book</span>
        <span className="text-xs text-muted">{ticker}</span>
      </div>

      {/* Column headers */}
      <div className="grid grid-cols-3 px-3 py-1 text-muted text-xs border-b border-border flex-shrink-0">
        <span>Price</span>
        <span className="text-center">Qty</span>
        <span className="text-right">Total</span>
      </div>

      {/* Asks (sell orders) */}
      <div className="flex-1 overflow-hidden flex flex-col justify-end">
        {displayAsks.map((ask, i) => (
          <OrderRow
            key={i}
            price={ask.price}
            quantity={ask.quantity}
            maxQty={maxQty}
            side="ask"
          />
        ))}
      </div>

      {/* Spread */}
      <div className="grid grid-cols-3 px-3 py-1.5 border-y border-border bg-panel flex-shrink-0">
        <span className="text-text-primary font-semibold tabular-nums text-xs">
          ${currentPrice?.toFixed(2) ?? '--'}
        </span>
        <span className="text-muted text-xs text-center tabular-nums">{spread}</span>
        <span className="text-muted text-xs text-right tabular-nums">{spreadPct}%</span>
      </div>

      {/* Bids (buy orders) */}
      <div className="flex-1 overflow-hidden">
        {bids.map((bid, i) => (
          <OrderRow
            key={i}
            price={bid.price}
            quantity={bid.quantity}
            maxQty={maxQty}
            side="bid"
          />
        ))}
      </div>
    </div>
  );
}

function OrderRow({ price, quantity, maxQty, side }) {
  const pct = Math.min((quantity / maxQty) * 100, 100);
  const isAsk = side === 'ask';
  const total = (price * quantity).toFixed(0);

  return (
    <div className="relative grid grid-cols-3 px-3 py-0.5 hover:bg-panel transition-colors cursor-default">
      {/* Depth bar */}
      <div
        className="absolute inset-y-0 right-0"
        style={{
          width: `${pct}%`,
          background: isAsk ? 'rgba(248,81,73,0.1)' : 'rgba(63,185,80,0.1)',
        }}
      />
      <span className={`tabular-nums text-xs z-10 ${isAsk ? 'text-red' : 'text-green'}`}>
        {price.toFixed(2)}
      </span>
      <span className="tabular-nums text-xs text-center text-text-primary z-10">
        {quantity.toLocaleString()}
      </span>
      <span className="tabular-nums text-xs text-right text-muted z-10">
        {parseInt(total).toLocaleString()}
      </span>
    </div>
  );
}
