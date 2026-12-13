// stat card: a number + label. children go underneath (e.g. a progress bar)
export default function StatCard({ value, label, tone, children }) {
  return (
    <div className="stat">
      <b className={tone}>{value}</b>
      <small>{label}</small>
      {children}
    </div>
  );
}
