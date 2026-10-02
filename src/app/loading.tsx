export default function Loading() {
  return (
    <div
      className="container page-content"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className="loading-state">Finding your next path…</div>
      <div className="loading-skeletons">
        {[1, 2, 3].map((id) => (
          <div key={id} className="panel skeleton-card" />
        ))}
      </div>
    </div>
  );
}
