import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';

const fmt = ms => new Date(ms).toLocaleTimeString('en-US', { hour12: false });

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const price = payload[0].value;
  return (
    <div className="bg-panel border border-border rounded px-3 py-2 text-xs shadow-xl">
      <div className="text-muted">{fmt(label)}</div>
      <div className="text-text-primary font-semibold mt-0.5">${price.toFixed(2)}</div>
    </div>
  );
};

export default function PriceChart({ ticker, stock }) {
  if (!stock) {
    return (
      <div className="flex items-center justify-center h-full text-muted text-sm">
        Loading...
      </div>
    );
  }

  const history = stock.history || [];
  const firstPrice = history[0]?.price ?? stock.price;
  const isUp = (stock.price ?? firstPrice) >= firstPrice;
  const color = isUp ? '#3fb950' : '#f85149';
  const fillId = `grad-${ticker}`;

  const yMin = history.length > 0 ? Math.min(...history.map(h => h.price)) * 0.9995 : stock.price * 0.99;
  const yMax = history.length > 0 ? Math.max(...history.map(h => h.price)) * 1.0005 : stock.price * 1.01;

  return (
    <div className="flex flex-col h-full px-4 pt-3 pb-0">
      {/* Stock header info */}
      <div className="flex items-baseline gap-4 mb-2 flex-shrink-0">
        <div>
          <span className="text-xl font-bold text-text-primary">{ticker}</span>
          <span className="ml-2 text-muted text-sm">{stock.name}</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-text-primary tabular-nums">
            ${stock.price?.toFixed(2) ?? '--'}
          </span>
          <span className={`text-sm font-medium tabular-nums ${stock.change >= 0 ? 'text-green' : 'text-red'}`}>
            {stock.change >= 0 ? '+' : ''}{stock.change?.toFixed(2)}%
          </span>
        </div>
        <div className="text-muted text-xs ml-auto">
          Vol: {stock.volume?.toLocaleString() ?? '--'}
        </div>
      </div>

      {/* Chart */}
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
            <defs>
              <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.25} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#21262d" vertical={false} />
            <XAxis
              dataKey="time"
              tickFormatter={fmt}
              tick={{ fill: '#7d8590', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={60}
            />
            <YAxis
              domain={[yMin, yMax]}
              tick={{ fill: '#7d8590', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              width={70}
              tickFormatter={v => `$${v.toFixed(2)}`}
              orientation="right"
            />
            <Tooltip content={<CustomTooltip />} />
            {stock.prevClose && (
              <ReferenceLine
                y={stock.prevClose}
                stroke="#7d8590"
                strokeDasharray="4 4"
                strokeWidth={1}
              />
            )}
            <Area
              type="monotone"
              dataKey="price"
              stroke={color}
              fill={`url(#${fillId})`}
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
