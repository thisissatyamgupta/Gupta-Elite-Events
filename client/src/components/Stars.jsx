export default function Stars({ n, className = '' }) {
  const v = Math.max(0, Math.min(5, Math.round(n)));
  return (
    <span className={`stars ${className}`} role="img" aria-label={`${v} out of 5 stars`}>
      {'★'.repeat(v)}
      <span className="stars__off">{'★'.repeat(5 - v)}</span>
    </span>
  );
}
