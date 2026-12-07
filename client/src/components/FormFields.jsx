import React, { useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCloudArrowUp, faFile } from '@fortawesome/free-solid-svg-icons';

export function FormInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  required = false,
  disabled = false,
  min,
  max,
  step,
  className = '',
}) {
  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label className="form-label" htmlFor={name}>
          {label}
          {required && <span className="required-star">*</span>}
        </label>
      )}
      <input
        id={name}
        name={name}
        type={type}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        className={`form-control ${error ? 'has-error' : ''}`}
      />
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}

export function FormSelect({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = 'Select...',
  error,
  required = false,
  disabled = false,
  className = '',
}) {
  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label className="form-label" htmlFor={name}>
          {label}
          {required && <span className="required-star">*</span>}
        </label>
      )}
      <select
        id={name}
        name={name}
        value={value ?? ''}
        onChange={onChange}
        disabled={disabled}
        className={`form-control ${error ? 'has-error' : ''}`}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => {
          const val = typeof opt === 'object' ? opt.value : opt;
          const lbl = typeof opt === 'object' ? opt.label : opt;
          return (
            <option key={val} value={val}>
              {lbl}
            </option>
          );
        })}
      </select>
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}

export function FormTextarea({
  label,
  name,
  value,
  onChange,
  placeholder,
  rows = 3,
  error,
  required = false,
  className = '',
}) {
  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label className="form-label" htmlFor={name}>
          {label}
          {required && <span className="required-star">*</span>}
        </label>
      )}
      <textarea
        id={name}
        name={name}
        rows={rows}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        className={`form-control ${error ? 'has-error' : ''}`}
      />
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}

export function FormDate({
  label,
  name,
  value,
  onChange,
  error,
  required = false,
  disabled = false,
  className = '',
}) {
  return (
    <FormInput
      label={label}
      name={name}
      type="date"
      value={value}
      onChange={onChange}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
    />
  );
}

export function FileUpload({
  label,
  name,
  value,
  onChange,
  accept = 'image/*,.pdf',
  error,
  required = false,
  className = '',
}) {
  const inputRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChange?.({
        target: {
          name,
          value: reader.result,
          fileName: file.name,
        },
      });
    };
    reader.readAsDataURL(file);
  };

  const isImage = typeof value === 'string' && value.startsWith('data:image');

  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="required-star">*</span>}
        </label>
      )}
      <div
        className="upload-box"
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFile}
          style={{ display: 'none' }}
        />
        {value ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
            {isImage ? (
              <img
                src={value}
                alt="Preview"
                style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8 }}
              />
            ) : (
              <FontAwesomeIcon icon={faFile} style={{ fontSize: 24, color: 'var(--primary)' }} />
            )}
            <span style={{ fontSize: 13, color: 'var(--text)' }}>
              File selected — click to replace
            </span>
          </div>
        ) : (
          <div style={{ color: 'var(--text-muted)' }}>
            <FontAwesomeIcon icon={faCloudArrowUp} style={{ fontSize: 22, marginBottom: 6 }} />
            <div style={{ fontSize: 13 }}>Click to upload file (PNG, JPG, PDF)</div>
          </div>
        )}
      </div>
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
