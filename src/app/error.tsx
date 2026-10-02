"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="container page-content">
      <div className="empty-state">
        <h2>A brief detour.</h2>
        <p>
          This page couldn’t load. If PostgreSQL is unavailable, start it and
          run migrations and seed. Your saved device copies are kept locally.
        </p>
        <a className="button button-outline" href="/trips">
          Open saved trips
        </a>
        <button className="button" onClick={reset}>
          Try again
        </button>
      </div>
    </div>
  );
}
