export default function Header({ portfolio, connected }) {
  const pnlColor = portfolio.totalPnL >= 0 ? 'text-green' : 'text-red';
  const pnlSign = portfolio.totalPnL >= 0 ? '+' : '';

  return (
    <header className="flex items-center justify-between px-5 py-3 border-b border-border bg-panel flex-shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <span className="text-lg font-bold tracking-tight text-blue">TradeX</span>
        <span className="text-muted text-xs">Stock Exchange Simulator</span>
        <div className={`flex items-center gap-1.5 ml-2 ${connected ? 'text-green' : 'text-red'}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-green animate-pulse' : 'bg-red'}`} />
          <span className="text-xs">{connected ? 'LIVE' : 'OFFLINE'}</span>
        </div>
      </div>

      {/* Account summary */}
      <div className="flex items-center gap-8">
        <Stat label="Cash" value={`$${portfolio.cash.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} />
        <Stat label="Invested" value={`$${portfolio.marketValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} />
        <Stat label="Total Value" value={`$${portfolio.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} valueClass="text-blue" />
        <Stat
          label="Unrealized P&L"
          value={`${pnlSign}$${Math.abs(portfolio.totalPnL).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          valueClass={pnlColor}
        />
        <div className="px-3 py-1 bg-green-dim border border-green rounded text-green text-xs font-semibold tracking-widest">
          MKT OPEN
        </div>
      </div>
    </header>
  );
}

function Stat({ label, value, valueClass = 'text-text-primary' }) {
  return (
    <div className="flex flex-col items-end">
      <span className="text-muted text-xs">{label}</span>
      <span className={`text-sm font-semibold ${valueClass}`}>{value}</span>
    </div>
  );
}
