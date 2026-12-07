import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleCheck,
  faCircleXmark,
  faCircleInfo,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';

export default function ToastContainer({ toasts = [], onRemove }) {
  if (!toasts.length) return null;

  const getIcon = (type) => {
    if (type === 'error') return { icon: faCircleXmark, color: 'var(--danger)' };
    if (type === 'info') return { icon: faCircleInfo, color: 'var(--info)' };
    return { icon: faCircleCheck, color: 'var(--success)' };
  };

  return (
    <div className="toast-container">
      {toasts.map((toast) => {
        const { icon, color } = getIcon(toast.type);
        return (
          <div key={toast.id} className={`toast-item ${toast.type || 'success'}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <FontAwesomeIcon icon={icon} style={{ color, fontSize: 18 }} />
              <div>
                {toast.title && (
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{toast.title}</div>
                )}
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{toast.message}</div>
              </div>
            </div>
            <button
              type="button"
              className="btn-ghost"
              style={{ border: 'none', padding: 4, cursor: 'pointer', borderRadius: 6 }}
              onClick={() => onRemove(toast.id)}
              aria-label="Dismiss toast"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
