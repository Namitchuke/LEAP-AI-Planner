import React from 'react'

export default function SelectField({
  label,
  name,
  value,
  onChange,
  options = [],
  required = false,
  placeholder = 'Select an option',
  error,
  className = '',
}) {
  const handleFocus = (e) => {
    e.target.style.borderColor = '#5452E4'
    e.target.style.boxShadow = '0 0 0 3px rgba(84,82,228,0.15)'
  }

  const handleBlur = (e) => {
    e.target.style.borderColor = error ? '#EF4444' : '#E5E7EB'
    e.target.style.boxShadow = 'none'
  }

  // Normalise options to {value, label} objects
  const normalisedOptions = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  )

  return (
    <div className={`mb-5 ${className}`}>
      {label && (
        <label
          htmlFor={name}
          style={{
            display: 'block',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 600,
            fontSize: 13,
            color: '#1C1B64',
            marginBottom: 6,
          }}
        >
          {label}
          {required && (
            <span style={{ color: '#EF4444', marginLeft: 3 }}>*</span>
          )}
        </label>
      )}

      <div style={{ position: 'relative' }}>
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          style={{
            width: '100%',
            border: `1.5px solid ${error ? '#EF4444' : '#E5E7EB'}`,
            borderRadius: 12,
            padding: '12px 40px 12px 16px',
            fontSize: 14,
            fontFamily: 'Inter, sans-serif',
            color: value ? '#1C1B64' : '#9CA3AF',
            backgroundColor: 'white',
            appearance: 'none',
            cursor: 'pointer',
            outline: 'none',
            transition: 'border-color 0.2s, box-shadow 0.2s',
          }}
          onFocus={handleFocus}
          onBlur={handleBlur}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {normalisedOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Custom dropdown arrow */}
        <div
          style={{
            position: 'absolute',
            right: 14,
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#9CA3AF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>

      {error && (
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 12,
            color: '#EF4444',
            marginTop: 5,
          }}
        >
          {error}
        </p>
      )}
    </div>
  )
}
