import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export default function Tabs({ tabs = [], activeTab, onChange }) {
  return (
    <div>
      <div className="tabs-header" role="tablist">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`tab-btn ${isActive ? 'active' : ''}`}
              onClick={() => onChange(tab.id)}
            >
              {tab.icon && <FontAwesomeIcon icon={tab.icon} />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
      <div>
        {tabs.find((t) => t.id === activeTab)?.content}
      </div>
    </div>
  );
}
