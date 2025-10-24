'use client';

const STATUS_COLORS = {
  RECRUITING: 'status-dot recruiting',
  NOT_YET_RECRUITING: 'status-dot not-yet',
  ACTIVE_NOT_RECRUITING: 'status-dot not',
};

export default function TrialCard({ trial }) {
  const statusClass = STATUS_COLORS[trial.overallStatus] ?? 'status-dot not';

  return (
    <article className="trial-card">
      <header className="trial-card__header">
        <span className={statusClass} aria-hidden="true" />
        <div>
          <h3>{trial.title}</h3>
          <p className="trial-card__status">{trial.displayStatus ?? 'Status not specified'}</p>
        </div>
        {trial.url ? (
          <a href={trial.url} target="_blank" rel="noopener noreferrer" className="trial-card__link">
            Open
          </a>
        ) : null}
      </header>
      {trial.summary ? <p className="trial-card__summary">{trial.summary}</p> : null}
      <ul className="trial-card__meta">
        <li>
          <strong>Condition:</strong> {trial.conditions?.join(', ') || 'Not specified'}
        </li>
        <li>
          <strong>Gender:</strong> {trial.gender || 'Not specified'}
        </li>
        <li>
          <strong>Age range:</strong> {trial.ageRange || 'Not specified'}
        </li>
        <li>
          <strong>Locations:</strong> {trial.locations?.join('; ') || 'Not specified'}
        </li>
      </ul>
    </article>
  );
}
