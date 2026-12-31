"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="empty">
      <h2>This preview couldn’t load</h2>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
