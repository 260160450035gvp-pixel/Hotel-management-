// A simple bar chart made with HTML and CSS (no chart library needed).
export default function BarChart({ title, data, valueKey, format = (v) => v }) {
  const max = Math.max(...data.map((d) => d[valueKey]), 1);
  return (
    <div className="panel h-100">
      <h6>{title}</h6>
      <div className="bar-chart">
        {data.map((d) => (
          <div key={d.month} className="bar-col" title={`${d.month}: ${format(d[valueKey])}`}>
            <span className="bar-value">{format(d[valueKey])}</span>
            <div className="bar-track"><div className="bar" style={{ height: `${(d[valueKey] / max) * 100}%` }} /></div>
            <span className="bar-label">{d.month}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
