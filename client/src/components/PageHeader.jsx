import React from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight, faHouse } from '@fortawesome/free-solid-svg-icons';

export default function PageHeader({ title, subtitle, breadcrumb = [], actions }) {
  return (
    <div className="page-header no-print">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && (
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-muted)' }}>
            {subtitle}
          </p>
        )}
        <div className="breadcrumb">
          <Link to="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <FontAwesomeIcon icon={faHouse} style={{ fontSize: 11 }} />
            <span>Home</span>
          </Link>
          {breadcrumb.map((item, idx) => (
            <React.Fragment key={idx}>
              <FontAwesomeIcon icon={faChevronRight} style={{ fontSize: 9, opacity: 0.6 }} />
              {item.path ? (
                <Link to={item.path}>{item.label}</Link>
              ) : (
                <span style={{ color: 'var(--text)', fontWeight: 500 }}>{item.label || item}</span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}
