const fmtTime = iso => new Date(iso).toLocaleTimeString('en-US', { hour12: false });
const fmtDate = iso => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export default function TradeHistory({ transactions = [] }) {
  if (transactions.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted text-xs">
        No trades yet. Place your first order!
      </div>
    );
  }

  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="text-muted border-b border-border sticky top-0 bg-surface">
          {['Time', 'Ticker', 'Side', 'Type', 'Qty', 'Price', 'Total', 'Status'].map(h => (
            <th key={h} className="px-3 py-2 text-left font-normal">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {transactions.map(tx => (
          <tr key={tx.id} className="border-b border-border/50 hover:bg-panel transition-colors">
            <td className="px-3 py-2 text-muted tabular-nums">
              {fmtDate(tx.timestamp)} {fmtTime(tx.timestamp)}
            </td>
            <td className="px-3 py-2 font-semibold text-text-primary">{tx.ticker}</td>
            <td className={`px-3 py-2 font-semibold uppercase ${tx.side === 'buy' ? 'text-green' : 'text-red'}`}>
              {tx.side}
            </td>
            <td className="px-3 py-2 text-muted capitalize">{tx.orderType}</td>
            <td className="px-3 py-2 tabular-nums">{tx.quantity.toLocaleString()}</td>
            <td className="px-3 py-2 tabular-nums">${tx.price.toFixed(2)}</td>
            <td className="px-3 py-2 tabular-nums">${tx.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
            <td className="px-3 py-2">
              <span className="px-1.5 py-0.5 bg-green-dim text-green rounded text-xs">
                {tx.status}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
