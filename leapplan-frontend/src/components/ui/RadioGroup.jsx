import React from 'react'

export default function RadioGroup({
  label,
  name,
  value,
  onChange,
  options = [],
  required = false,
  error,
  className = '',
}) {
  const handleSelect = (option) => {
    onChange({ target: { name, value: option } })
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
            marginBottom: 10,
          }}
        >
          {label}
          {required && (
            <span style={{ color: '#EF4444', marginLeft: 3 }}>*</span>
          )}
        </label>
      )}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        {options.map((option) => {
          const isSelected = value === option
          return (
            <button
              key={option}
              type="button"
              onClick={() => handleSelect(option)}
              style={{
                padding: '9px 18px',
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
                  e.currentTarget.style.backgroundColor = '#FAFAFE'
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
