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

const MAX_SELECTIONS = 3

// How many AI slots will be filled based on how many the student picks
function getAiSlots(n) {
  if (n === 0) return 3
  if (n === 1) return 2
  if (n === 2) return 1
  return 0 // 3 selected → 0 AI slots (+ 1 bonus callout in plan)
}

export default function CountryPicker({ value = [], onChange, label }) {
  // Grid is only locked when the counselor EXPLICITLY chose "No Preference"
  // An empty array means nothing selected yet — grid stays open
  const isNoPreference = Array.isArray(value) && value.includes('No Preference')
  const selected = Array.isArray(value) ? value.filter(v => v !== 'No Preference') : []
  const atLimit = selected.length >= MAX_SELECTIONS

  const handleNoPreference = () => {
    if (isNoPreference) {
      // Toggle off: clear back to empty (grid re-opens)
      onChange({ target: { name: 'country_pref', value: [] } })
    } else {
      // Toggle on: explicitly mark no preference (clears any country picks)
      onChange({ target: { name: 'country_pref', value: ['No Preference'] } })
    }
  }

  const handleCountryToggle = (countryName) => {
    const current = selected
    if (current.includes(countryName)) {
      onChange({ target: { name: 'country_pref', value: current.filter(v => v !== countryName) } })
    } else {
      if (current.length < MAX_SELECTIONS) {
        onChange({ target: { name: 'country_pref', value: [...current, countryName] } })
      }
    }
  }

  const aiSlots = getAiSlots(selected.length)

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
              <path d="M2 6L5 9L10 3" stroke="#5452E4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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
          opacity: isNoPreference ? 0.4 : 1,
          pointerEvents: isNoPreference ? 'none' : 'auto',
          transition: 'opacity 0.2s ease',
        }}
      >
        {COUNTRIES.map((country) => {
          const isSelected = selected.includes(country.name)
          const isDisabled = !isSelected && atLimit

          return (
            <button
              key={country.name}
              type="button"
              onClick={() => handleCountryToggle(country.name)}
              disabled={isDisabled}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 14px',
                borderRadius: 12,
                fontSize: 13,
                fontFamily: 'Inter, sans-serif',
                fontWeight: isSelected ? 600 : 500,
                cursor: isDisabled ? 'not-allowed' : 'pointer',
                border: `1.5px solid ${isSelected ? '#5452E4' : '#E5E7EB'}`,
                backgroundColor: isSelected ? '#EDEDFF' : isDisabled ? '#F9FAFB' : 'white',
                color: isSelected ? '#5452E4' : isDisabled ? '#C4C4C4' : '#4B5563',
                transition: 'all 0.18s ease',
                outline: 'none',
                position: 'relative',
                opacity: isDisabled ? 0.5 : 1,
              }}
              onMouseEnter={e => {
                if (!isSelected && !isNoPreference && !isDisabled) {
                  e.currentTarget.style.borderColor = '#C2C1FF'
                  e.currentTarget.style.backgroundColor = '#FAFAFE'
                }
              }}
              onMouseLeave={e => {
                if (!isSelected && !isDisabled) {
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
                    <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Status bar */}
      {!isNoPreference && (
        <div style={{ marginTop: 10 }}>
          {selected.length === 0 ? null : atLimit ? (
            <p style={{
              fontFamily: 'Inter, sans-serif', fontSize: 12,
              color: '#D97706', fontWeight: 600, margin: 0,
              display: 'flex', alignItems: 'center', gap: 5,
            }}>
              <span>⚠</span> Max 3 countries selected — deselect one to change
            </p>
          ) : (
            <p style={{
              fontFamily: 'Inter, sans-serif', fontSize: 12,
              color: '#5452E4', fontWeight: 500, margin: 0,
            }}>
              {selected.length} {selected.length === 1 ? 'country' : 'countries'} selected
              &nbsp;·&nbsp; AI will recommend {aiSlots} more
              {selected.length === 3 ? ' + 1 bonus pick in your plan' : ''}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
