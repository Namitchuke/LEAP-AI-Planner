import React from 'react'

export default function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  error,
  hint,
  multiline = false,
  rows = 3,
  className = '',
}) {
  const baseInputStyle = {
    width: '100%',
    border: `1.5px solid ${error ? '#EF4444' : '#E5E7EB'}`,
    borderRadius: 12,
    padding: '12px 16px',
    fontSize: 14,
    fontFamily: 'Inter, sans-serif',
    color: '#1C1B64',
    backgroundColor: 'white',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    outline: 'none',
  }

  const handleFocus = (e) => {
    e.target.style.borderColor = '#5452E4'
    e.target.style.boxShadow = '0 0 0 3px rgba(84,82,228,0.15)'
  }

  const handleBlur = (e) => {
    e.target.style.borderColor = error ? '#EF4444' : '#E5E7EB'
    e.target.style.boxShadow = 'none'
  }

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

      {multiline ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={rows}
          style={{ ...baseInputStyle, resize: 'vertical', lineHeight: 1.5 }}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          style={baseInputStyle}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
      )}

      {hint && !error && (
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 12,
            color: '#9CA3AF',
            marginTop: 5,
          }}
        >
          {hint}
        </p>
      )}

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
