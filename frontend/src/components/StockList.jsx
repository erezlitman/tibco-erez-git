import { useRef, useEffect } from 'react';

export default function StockList({ stocks, selectedTicker, onSelect }) {
  const prevPrices = useRef({});

  const tickers = Object.keys(stocks);

  return (
    <div className="py-1">
      <div className="px-3 py-2 text-muted text-xs uppercase tracking-widest border-b border-border">
        Watchlist
      </div>
      {tickers.map(ticker => {
        const stock = stocks[ticker];
        if (!stock) return null;

        const change = stock.change ?? 0;
        const isUp = change >= 0;
        const prevPrice = prevPrices.current[ticker];
        const flashing = prevPrice != null && prevPrice !== stock.price
          ? stock.price > prevPrice ? 'up' : 'down'
          : null;
        prevPrices.current[ticker] = stock.price;

        return (
          <StockRow
            key={ticker}
            ticker={ticker}
            stock={stock}
            isUp={isUp}
            change={change}
            flash={flashing}
            selected={ticker === selectedTicker}
            onClick={() => onSelect(ticker)}
          />
        );
      })}
    </div>
  );
}

function StockRow({ ticker, stock, isUp, change, flash, selected, onClick }) {
  const priceRef = useRef(null);

  useEffect(() => {
    if (!flash || !priceRef.current) return;
    const el = priceRef.current;
    el.classList.remove('price-flash-up', 'price-flash-down');
    void el.offsetWidth; // reflow
    el.classList.add(flash === 'up' ? 'price-flash-up' : 'price-flash-down');
  }, [flash, stock?.price]);

  return (
    <div
      onClick={onClick}
      className={`px-3 py-2.5 cursor-pointer border-l-2 transition-colors ${
        selected
          ? 'bg-blue-dim border-l-blue'
          : 'border-l-transparent hover:bg-panel'
      }`}
    >
      <div className="flex justify-between items-start">
        <div>
          <div className="font-semibold text-text-primary text-sm">{ticker}</div>
          <div className="text-muted text-xs truncate max-w-[90px]">{stock.name?.split(' ')[0]}</div>
        </div>
        <div className="text-right">
          <div ref={priceRef} className="text-text-primary text-sm font-medium tabular-nums">
            ${stock.price?.toFixed(2) ?? '--'}
          </div>
          <div className={`text-xs tabular-nums ${isUp ? 'text-green' : 'text-red'}`}>
            {isUp ? '+' : ''}{change?.toFixed(2)}%
          </div>
        </div>
      </div>
    </div>
  );
}
