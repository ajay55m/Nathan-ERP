import React, { useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';

export default function Modal({
  isOpen,
  title,
  size = 'md',
  onClose,
  onSave,
  saveLabel = 'Save',
  cancelLabel = 'Cancel',
  hideFooter = false,
  footer = null,
  children,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className={`modal-container modal-${size}`} role="dialog" aria-modal="true">
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Close modal"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <div className="modal-body">{children}</div>

        {!hideFooter && (
          <div className="modal-footer">
            {footer !== null ? (
              footer
            ) : (
              <>
                <button type="button" className="btn btn-outline" onClick={onClose}>
                  {cancelLabel}
                </button>
                {onSave && (
                  <button type="button" className="btn btn-primary" onClick={onSave}>
                    {saveLabel}
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
