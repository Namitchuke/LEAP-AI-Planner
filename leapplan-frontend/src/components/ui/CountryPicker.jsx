import React from 'react'

const COUNTRIES = [
  { name: 'USA', flag: '🇺🇸' },
  { name: 'Canada', flag: '🇨🇦' },
  { name: 'UK', flag: '🇬🇧' },
  { name: 'Ireland', flag: '🇮🇪' },
  { name: 'Australia', flag: '🇦🇺' },
  { name: 'New Zealand', flag: '🇳🇿' },
  { name: 'UAE', flag: '🇦🇪' },
  { name: 'Singapore', flag: '🇸🇬' },
]

export default function CountryPicker({ value = [], onChange, label }) {
  const isNoPreference = value.length === 0 || value.includes('No Preference')

  const handleNoPreference = () => {
    if (!isNoPreference) {
      onChange({ target: { name: 'country_pref', value: [] } })
    }
  }

  const handleCountryToggle = (countryName) => {
    if (isNoPreference) {
      // Switching away from No Preference
      onChange({ target: { name: 'country_pref', value: [countryName] } })
      return
    }

    const current = Array.isArray(value) ? value.filter(v => v !== 'No Preference') : []
    const next = current.includes(countryName)
      ? current.filter((v) => v !== countryName)
      : [...current, countryName]

    onChange({ target: { name: 'country_pref', value: next } })
  }

  return (
    <div style={{ marginBottom: 20 }}>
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
        </label>
      )}

      {/* No Preference toggle */}
      <div style={{ marginBottom: 12 }}>
        <button
          type="button"
          onClick={handleNoPreference}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 18px',
            borderRadius: 100,
            fontSize: 13,
            fontFamily: 'Inter, sans-serif',
            fontWeight: isNoPreference ? 600 : 500,
            cursor: 'pointer',
            border: `1.5px solid ${isNoPreference ? '#5452E4' : '#E5E7EB'}`,
            backgroundColor: isNoPreference ? '#EDEDFF' : 'white',
            color: isNoPreference ? '#5452E4' : '#6B7280',
            transition: 'all 0.18s ease',
            outline: 'none',
          }}
        >
          {isNoPreference && (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path
                d="M2 6L5 9L10 3"
                stroke="#5452E4"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
          🌍 No Preference (show all)
        </button>
      </div>

      {/* Country grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
          gap: 10,
          opacity: isNoPreference ? 0.5 : 1,
          pointerEvents: isNoPreference ? 'none' : 'auto',
          transition: 'opacity 0.2s ease',
        }}
      >
        {COUNTRIES.map((country) => {
          const isSelected =
            !isNoPreference &&
            Array.isArray(value) &&
            value.includes(country.name)

          return (
            <button
              key={country.name}
              type="button"
              onClick={() => handleCountryToggle(country.name)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 14px',
                borderRadius: 12,
                fontSize: 13,
                fontFamily: 'Inter, sans-serif',
                fontWeight: isSelected ? 600 : 500,
                cursor: 'pointer',
                border: `1.5px solid ${isSelected ? '#5452E4' : '#E5E7EB'}`,
                backgroundColor: isSelected ? '#EDEDFF' : 'white',
                color: isSelected ? '#5452E4' : '#4B5563',
                transition: 'all 0.18s ease',
                outline: 'none',
                position: 'relative',
              }}
              onMouseEnter={e => {
                if (!isSelected && !isNoPreference) {
                  e.currentTarget.style.borderColor = '#C2C1FF'
                  e.currentTarget.style.backgroundColor = '#FAFAFE'
                }
              }}
              onMouseLeave={e => {
                if (!isSelected) {
                  e.currentTarget.style.borderColor = '#E5E7EB'
                  e.currentTarget.style.backgroundColor = 'white'
                }
              }}
            >
              <span style={{ fontSize: 20, lineHeight: 1 }}>{country.flag}</span>
              <span style={{ flex: 1, textAlign: 'left' }}>{country.name}</span>
              {isSelected && (
                <div
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    backgroundColor: '#5452E4',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                    <path
                      d="M2 6L5 9L10 3"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Selection count */}
      {!isNoPreference && value.length > 0 && (
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 12,
            color: '#5452E4',
            marginTop: 8,
            fontWeight: 500,
          }}
        >
          {value.length} countr{value.length === 1 ? 'y' : 'ies'} selected
        </p>
      )}
    </div>
  )
}
