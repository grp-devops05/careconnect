export default function ProgressBar({ percent }) {
  const value = Math.max(0, Number(percent) || 0);
  const width = Math.min(100, value);
  return (
    <div className="progress" aria-label="Progress">
      <div className="progress-bar" style={{ width: `${width}%` }} />
      <span className="progress-label">{value}%</span>
    </div>
  );
}
