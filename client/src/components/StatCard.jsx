import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowTrendUp, faArrowTrendDown } from '@fortawesome/free-solid-svg-icons';

export default function StatCard({
  icon,
  title,
  label,
  value,
  trend,
  sub,
  trendType = 'up',
  color = 'var(--primary)',
  bg = 'var(--primary-soft)',
}) {
  const heading = title || label || '';
  const caption = trend ?? sub;

  return (
    <div className="stat-card">
      <div style={{ minWidth: 0 }}>
        {heading && <div className="stat-title">{heading}</div>}
        <div className="stat-value">{value}</div>
        {caption && (
          <div className={`stat-trend ${trendType}`}>
            {trendType === 'up' && <FontAwesomeIcon icon={faArrowTrendUp} />}
            {trendType === 'down' && <FontAwesomeIcon icon={faArrowTrendDown} />}
            <span>{caption}</span>
          </div>
        )}
      </div>
      {icon && (
        <div className="stat-icon" style={{ color, background: bg }}>
          <FontAwesomeIcon icon={icon} />
        </div>
      )}
    </div>
  );
}
