import { useState } from 'react';

export default function TradingPanel({ ticker, stock, portfolio, onOrder }) {
  const [side, setSide] = useState('buy');
  const [orderType, setOrderType] = useState('market');
  const [quantity, setQuantity] = useState('');
  const [limitPrice, setLimitPrice] = useState('');
  const [loading, setLoading] = useState(false);

  const price = stock?.price ?? 0;
  const execPrice = orderType === 'market' ? price : (parseFloat(limitPrice) || 0);
  const qty = parseInt(quantity) || 0;
  const total = qty * execPrice;

  const position = portfolio?.positions?.find(p => p.ticker === ticker);
  const sharesOwned = position?.quantity ?? 0;

  const canBuy = side === 'buy' && total > 0 && total <= (portfolio?.cash ?? 0);
  const canSell = side === 'sell' && qty > 0 && qty <= sharesOwned;
  const canSubmit = side === 'buy' ? canBuy : canSell;

  const handleSubmit = async () => {
    if (!canSubmit || loading) return;
    setLoading(true);
    const result = await onOrder({
      ticker,
      orderType,
      side,
      quantity: qty,
      limitPrice: parseFloat(limitPrice),
    });
    setLoading(false);
    if (result?.success) {
      setQuantity('');
      setLimitPrice('');
    }
  };

  const setMaxQty = () => {
    if (side === 'buy' && execPrice > 0) {
      setQuantity(String(Math.floor((portfolio?.cash ?? 0) / execPrice)));
    } else if (side === 'sell') {
      setQuantity(String(sharesOwned));
    }
  };

  return (
    <div className="border-t border-border p-3 bg-panel">
      <div className="text-xs uppercase tracking-widest text-muted mb-3">{ticker} — Place Order</div>

      {/* Buy / Sell toggle */}
      <div className="grid grid-cols-2 gap-1 mb-3">
        <button
          onClick={() => setSide('buy')}
          className={`py-2 rounded text-sm font-semibold transition-all ${
            side === 'buy'
              ? 'bg-green text-surface'
              : 'bg-green-dim text-green border border-green/30 hover:border-green'
          }`}
        >
          Buy
        </button>
        <button
          onClick={() => setSide('sell')}
          className={`py-2 rounded text-sm font-semibold transition-all ${
            side === 'sell'
              ? 'bg-red text-surface'
              : 'bg-red-dim text-red border border-red/30 hover:border-red'
          }`}
        >
          Sell
        </button>
      </div>

      {/* Order type */}
      <div className="grid grid-cols-2 gap-1 mb-3">
        {['market', 'limit'].map(t => (
          <button
            key={t}
            onClick={() => setOrderType(t)}
            className={`py-1.5 rounded text-xs transition-all border ${
              orderType === t
                ? 'border-blue text-blue bg-blue-dim'
                : 'border-border text-muted hover:border-muted'
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Current price display */}
      <div className="flex justify-between text-xs text-muted mb-2">
        <span>Market Price</span>
        <span className="text-text-primary tabular-nums">${price.toFixed(2)}</span>
      </div>

      {/* Quantity */}
      <div className="mb-2">
        <div className="flex justify-between text-xs text-muted mb-1">
          <span>Quantity (shares)</span>
          <button onClick={setMaxQty} className="text-blue hover:underline">Max</button>
        </div>
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={e => setQuantity(e.target.value)}
          placeholder="0"
          className="w-full bg-surface border border-border rounded px-3 py-2 text-sm text-text-primary focus:border-blue focus:outline-none tabular-nums"
        />
      </div>

      {/* Limit price (only for limit orders) */}
      {orderType === 'limit' && (
        <div className="mb-2">
          <div className="text-xs text-muted mb-1">Limit Price ($)</div>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={limitPrice}
            onChange={e => setLimitPrice(e.target.value)}
            placeholder={price.toFixed(2)}
            className="w-full bg-surface border border-border rounded px-3 py-2 text-sm text-text-primary focus:border-blue focus:outline-none tabular-nums"
          />
        </div>
      )}

      {/* Order summary */}
      <div className="bg-surface rounded p-2 mb-3 space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-muted">Est. {side === 'buy' ? 'Cost' : 'Proceeds'}</span>
          <span className="text-text-primary tabular-nums">
            {total > 0 ? `$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'}
          </span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-muted">{side === 'buy' ? 'Available Cash' : 'Shares Owned'}</span>
          <span className="text-text-primary tabular-nums">
            {side === 'buy'
              ? `$${(portfolio?.cash ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
              : `${sharesOwned} shares`}
          </span>
        </div>
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={!canSubmit || loading}
        className={`w-full py-2.5 rounded font-semibold text-sm transition-all ${
          canSubmit && !loading
            ? side === 'buy'
              ? 'bg-green hover:bg-green/90 text-surface'
              : 'bg-red hover:bg-red/90 text-surface'
            : 'bg-border text-muted cursor-not-allowed'
        }`}
      >
        {loading
          ? 'Placing...'
          : `${side === 'buy' ? 'Buy' : 'Sell'} ${qty > 0 ? qty : ''} ${ticker}`}
      </button>

      {orderType === 'limit' && (
        <p className="text-muted text-xs mt-2 text-center">
          Limit orders fill immediately in simulation
        </p>
      )}
    </div>
  );
}
