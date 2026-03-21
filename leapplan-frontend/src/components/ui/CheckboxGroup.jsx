import React from 'react'

export default function CheckboxGroup({
  label,
  name,
  value = [],
  onChange,
  options = [],
  required = false,
  hint,
  error,
  className = '',
}) {
  const handleToggle = (option) => {
    const current = Array.isArray(value) ? value : []
    const next = current.includes(option)
      ? current.filter((v) => v !== option)
      : [...current, option]
    onChange({ target: { name, value: next } })
  }

  return (
    <div className={`mb-5 ${className}`}>
      {label && (
        <label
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

      {hint && (
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 12,
            color: '#9CA3AF',
            marginBottom: 10,
          }}
        >
          {hint}
        </p>
      )}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        {options.map((option) => {
          const isSelected = Array.isArray(value) && value.includes(option)
          return (
            <button
              key={option}
              type="button"
              onClick={() => handleToggle(option)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                borderRadius: 100,
                fontSize: 13,
                fontFamily: 'Inter, sans-serif',
                fontWeight: isSelected ? 600 : 500,
                cursor: 'pointer',
                border: `1.5px solid ${isSelected ? '#5452E4' : '#E5E7EB'}`,
                backgroundColor: isSelected ? '#5452E4' : 'white',
                color: isSelected ? 'white' : '#4B5563',
                transition: 'all 0.18s ease',
                outline: 'none',
              }}
              onMouseEnter={e => {
                if (!isSelected) {
                  e.currentTarget.style.borderColor = '#5452E4'
                  e.currentTarget.style.color = '#5452E4'
                  e.currentTarget.style.backgroundColor = '#F8F8FF'
                }
              }}
              onMouseLeave={e => {
                if (!isSelected) {
                  e.currentTarget.style.borderColor = '#E5E7EB'
                  e.currentTarget.style.color = '#4B5563'
                  e.currentTarget.style.backgroundColor = 'white'
                }
              }}
            >
              {isSelected && (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                >
                  <path
                    d="M2 6L5 9L10 3"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              {option}
            </button>
          )
        })}
      </div>

      {error && (
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 12,
            color: '#EF4444',
            marginTop: 6,
          }}
        >
          {error}
        </p>
      )}
    </div>
  )
}
