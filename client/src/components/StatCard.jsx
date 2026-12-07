import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowTrendUp, faArrowTrendDown } from '@fortawesome/free-solid-svg-icons';

export default function StatCard({
  icon,
  title,
  value,
  trend,
  trendType = 'up',
  color = 'var(--primary)',
  bg = 'var(--primary-soft)',
}) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-title">{title}</div>
        <div className="stat-value">{value}</div>
        {trend && (
          <div className={`stat-trend ${trendType}`}>
            {trendType === 'up' && <FontAwesomeIcon icon={faArrowTrendUp} />}
            {trendType === 'down' && <FontAwesomeIcon icon={faArrowTrendDown} />}
            <span>{trend}</span>
          </div>
        )}
      </div>
      <div className="stat-icon" style={{ color, background: bg }}>
        <FontAwesomeIcon icon={icon} />
      </div>
    </div>
  );
}
