export default function Portfolio({ portfolio }) {
  const { positions = [] } = portfolio;

  if (positions.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted text-xs">
        No open positions. Start trading!
      </div>
    );
  }

  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="text-muted border-b border-border sticky top-0 bg-surface">
          {['Ticker', 'Shares', 'Avg Cost', 'Last Price', 'Mkt Value', 'P&L', 'P&L %'].map(h => (
            <th key={h} className="px-3 py-2 text-left font-normal">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {positions.map(pos => {
          const pnlUp = pos.pnl >= 0;
          return (
            <tr key={pos.ticker} className="border-b border-border/50 hover:bg-panel transition-colors">
              <td className="px-3 py-2 font-semibold text-text-primary">{pos.ticker}</td>
              <td className="px-3 py-2 tabular-nums">{pos.quantity.toLocaleString()}</td>
              <td className="px-3 py-2 tabular-nums text-muted">${pos.avgPrice.toFixed(2)}</td>
              <td className="px-3 py-2 tabular-nums">${pos.currentPrice.toFixed(2)}</td>
              <td className="px-3 py-2 tabular-nums">${pos.marketValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
              <td className={`px-3 py-2 tabular-nums ${pnlUp ? 'text-green' : 'text-red'}`}>
                {pnlUp ? '+' : ''}${pos.pnl.toFixed(2)}
              </td>
              <td className={`px-3 py-2 tabular-nums ${pnlUp ? 'text-green' : 'text-red'}`}>
                {pnlUp ? '+' : ''}{pos.pnlPct.toFixed(2)}%
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
