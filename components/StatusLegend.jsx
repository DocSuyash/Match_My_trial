'use client';

export default function StatusLegend() {
  return (
    <div className="status-legend">
      <span>
        <span className="status-dot recruiting" aria-hidden="true" /> Recruiting
      </span>
      <span>
        <span className="status-dot not-yet" aria-hidden="true" /> Not yet recruiting
      </span>
      <span>
        <span className="status-dot not" aria-hidden="true" /> Not recruiting
      </span>
    </div>
  );
}
