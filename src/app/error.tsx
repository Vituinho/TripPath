"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="container page-content">
      <div className="empty-state">
        <h2>A brief detour.</h2>
        <p>
          This page couldn’t load. Your saved device trips are still available.
        </p>
        <button className="button" onClick={reset}>
          Try again
        </button>
      </div>
    </div>
  );
}
