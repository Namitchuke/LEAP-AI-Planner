import React, { useState, useRef, useEffect } from 'react'
import SelectField from '../ui/SelectField.jsx'
import RadioGroup from '../ui/RadioGroup.jsx'
import CheckboxGroup from '../ui/CheckboxGroup.jsx'
import CountryPicker from '../ui/CountryPicker.jsx'

const STUDY_MOTIVATIONS = [
  'Better job prospects',
  'Higher salary',
  'PR/Permanent settlement',
  'Skill development',
  'Change career field',
  'Global exposure',
  'Quality of life',
  'Family decision',
  'Other',
]

const COURSE_PREFS = [
  'MBA',
  'MS Computer Science',
  'MS Data Science/AI',
  'MS Finance',
  'MS Engineering',
  'MS Business Analytics',
  'MIM',
  'MPH',
  'LLM',
  'MS Economics',
  'Other Masters',
  'Other',
]

const POST_STUDY_OPTIONS = [
  'Stay Abroad Permanently',
  'Return to India',
  'Open to Either',
]

const CAREER_GOALS = [
  'Corporate job at MNC',
  'Product Management',
  'Investment Banking / Finance',
  'Management Consulting',
  'Technology / Software Engineering',
  'Data Science / AI / ML',
  'Marketing & Brand Management',
  'Healthcare / Medical Practice',
  'Research & Academia',
  'Government / Public Policy',
  'Operations & Supply Chain',
  'Creative / Design / Media',
  'Entrepreneurship / Startup',
  'Open / Not yet decided',
]

const UNIV_PREF_OPTIONS = [
  'University Ranking',
  'Scholarship Availability',
  'Budget / Low Fees',
  'Preferred City / Location',
  'Course Specialisation',
  'Industry Tie-ups & Placements',
  'Research Opportunities',
  'Small Class Size',
  'Intake Flexibility',
  'Campus Culture / Diversity',
  'Online / Hybrid Options',
  'Other',
]

const DETAIL_PLACEHOLDERS = {
  'University Ranking': 'e.g. Top 100 QS, any ranked university...',
  'Scholarship Availability': 'e.g. Merit-based, need-based scholarships...',
  'Budget / Low Fees': 'e.g. Under ₹20L tuition per year...',
  'Preferred City / Location': 'e.g. London, Toronto, Sydney...',
  'Course Specialisation': 'e.g. Must have AI/ML specialisation...',
  'Industry Tie-ups & Placements': 'e.g. Strong connections with Big Tech...',
  'Research Opportunities': 'e.g. Funded PhD pathway, strong research labs...',
  'Small Class Size': 'e.g. Cohort under 50 students preferred...',
  'Intake Flexibility': 'e.g. Jan or Sep intake options...',
  'Campus Culture / Diversity': 'e.g. International student-friendly campus...',
  'Online / Hybrid Options': 'e.g. Needs hybrid learning options...',
  'Other': 'Add more details about this preference...',
}

// Dropdown component for university preferences
function UnivPrefDropdown({ data, onChange }) {
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef(null)

  // Close on outside click
  useEffect(() => {
    function handler(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const prefs = data.univ_prefs || []
  const noPreference = data.no_univ_pref || false

  const isSelected = (option) => prefs.some(p => p.type === option)

  const toggleNoPreference = () => {
    const next = !noPreference
    onChange('no_univ_pref', next)
    if (next) onChange('univ_prefs', [])
  }

  const toggleOption = (option) => {
    // Deselect "No Preference" when picking a real option
    if (noPreference) onChange('no_univ_pref', false)

    if (isSelected(option)) {
      const updated = prefs
        .filter(p => p.type !== option)
        .map((p, i) => ({ ...p, priority: i + 1 }))
      onChange('univ_prefs', updated)
    } else {
      onChange('univ_prefs', [...prefs, { type: option, detail: '', priority: prefs.length + 1 }])
    }
  }

  const selectedCount = noPreference ? 0 : prefs.length
  const triggerLabel =
    noPreference
      ? '✓ No specific preference'
      : selectedCount === 0
        ? 'Select preferences...'
        : `${selectedCount} preference${selectedCount > 1 ? 's' : ''} selected`

  return (
    <div className="mb-5" ref={dropdownRef}>
      <label className="block text-sm font-semibold text-[#1C1B64] mb-1">
        University / Study Preferences
      </label>
      <p className="text-xs text-gray-400 mb-2">
        Select all that apply — then add details and set priority below.
      </p>

      {/* Dropdown trigger */}
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 14px',
          border: open ? '1.5px solid #5452E4' : '1.5px solid #E5E7EB',
          borderRadius: 12,
          backgroundColor: 'white',
          cursor: 'pointer',
          transition: 'border-color 0.15s ease',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        <span style={{
          fontSize: 14,
          color: noPreference ? '#15803D' : selectedCount > 0 ? '#1C1B64' : '#9CA3AF',
          fontWeight: selectedCount > 0 || noPreference ? 500 : 400,
        }}>
          {triggerLabel}
        </span>
        <svg
          width="16" height="16" viewBox="0 0 24 24"
          fill="none" stroke={open ? '#5452E4' : '#9CA3AF'} strokeWidth="2.5"
          strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease', flexShrink: 0 }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div style={{
          position: 'absolute',
          zIndex: 50,
          width: 'calc(100% - 0px)',
          maxWidth: 620,
          marginTop: 4,
          backgroundColor: 'white',
          border: '1.5px solid #E5E7EB',
          borderRadius: 12,
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          overflow: 'hidden',
        }}>
          {/* No Preference option */}
          <div
            onClick={toggleNoPreference}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '11px 16px',
              cursor: 'pointer',
              backgroundColor: noPreference ? '#F0FDF4' : 'white',
              borderBottom: '1px solid #F3F4F6',
            }}
            onMouseEnter={e => !noPreference && (e.currentTarget.style.backgroundColor = '#F9FAFB')}
            onMouseLeave={e => !noPreference && (e.currentTarget.style.backgroundColor = 'white')}
          >
            <div style={{
              width: 18, height: 18, borderRadius: 4,
              border: noPreference ? '2px solid #22C55E' : '2px solid #D1D5DB',
              backgroundColor: noPreference ? '#22C55E' : 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, transition: 'all 0.15s ease',
            }}>
              {noPreference && (
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </div>
            <span style={{ fontSize: 14, fontWeight: 500, color: noPreference ? '#15803D' : '#374151', fontFamily: 'Inter, sans-serif' }}>
              No specific preference
            </span>
            <span style={{ marginLeft: 'auto', fontSize: 11, color: '#9CA3AF', fontFamily: 'Inter, sans-serif' }}>
              Clears all selections
            </span>
          </div>

          {/* Divider */}
          <div style={{ padding: '6px 16px', backgroundColor: '#F9FAFB' }}>
            <span style={{ fontSize: 11, color: '#9CA3AF', fontFamily: 'Inter, sans-serif', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Specific Preferences
            </span>
          </div>

          {/* Options list */}
          <div style={{ maxHeight: 280, overflowY: 'auto' }}>
            {UNIV_PREF_OPTIONS.map(option => {
              const checked = isSelected(option)
              return (
                <div
                  key={option}
                  onClick={() => toggleOption(option)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 16px',
                    cursor: 'pointer',
                    backgroundColor: checked ? '#EEF2FF' : 'white',
                    borderBottom: '1px solid #F3F4F6',
                    transition: 'background-color 0.1s ease',
                  }}
                  onMouseEnter={e => !checked && (e.currentTarget.style.backgroundColor = '#F9FAFB')}
                  onMouseLeave={e => !checked && (e.currentTarget.style.backgroundColor = 'white')}
                >
                  <div style={{
                    width: 18, height: 18, borderRadius: 4,
                    border: checked ? '2px solid #5452E4' : '2px solid #D1D5DB',
                    backgroundColor: checked ? '#5452E4' : 'white',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, transition: 'all 0.15s ease',
                  }}>
                    {checked && (
                      <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                  <span style={{ fontSize: 14, color: checked ? '#1C1B64' : '#374151', fontWeight: checked ? 600 : 400, fontFamily: 'Inter, sans-serif' }}>
                    {option}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Footer */}
          <div style={{
            padding: '10px 16px', borderTop: '1px solid #F3F4F6',
            display: 'flex', justifyContent: 'flex-end',
          }}>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                padding: '6px 16px', borderRadius: 8, border: 'none',
                backgroundColor: '#5452E4', color: 'white',
                fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
              }}
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Selected preferences — priority cards */}
      {prefs.length > 0 && (
        <div className="bg-[#F5F6FF] rounded-2xl p-4 border border-[#EDEDFF] mt-3">
          {/* Equal Priority Toggle */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-[#1C1B64]">
              {data.univ_equal_priority ? '⚖️ All factors equally prioritised' : '🏆 Drag to set priority order'}
            </span>
            <button
              type="button"
              onClick={() => onChange('univ_equal_priority', !data.univ_equal_priority)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all ${
                data.univ_equal_priority
                  ? 'bg-[#5452E4] text-white border-[#5452E4]'
                  : 'bg-white text-[#5452E4] border-[#5452E4]'
              }`}
            >
              {data.univ_equal_priority ? '⚖️ Equal ON' : 'Set Equal Priority'}
            </button>
          </div>

          {/* Priority cards */}
          <div className="space-y-2">
            {prefs.map((pref, idx) => {
              const total = prefs.length
              return (
                <div key={pref.type} className="bg-white rounded-xl p-3 border border-[#E5E7EB] shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    {/* Priority badge */}
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      data.univ_equal_priority ? 'bg-[#EDEDFF] text-[#5452E4]' : 'bg-[#5452E4] text-white'
                    }`}>
                      {data.univ_equal_priority ? '=' : idx + 1}
                    </div>
                    <span className="flex-1 text-sm font-semibold text-[#1C1B64]">{pref.type}</span>

                    {/* Up/Down arrows */}
                    {!data.univ_equal_priority && (
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            const arr = [...prefs]
                            ;[arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]]
                            onChange('univ_prefs', arr.map((p, i) => ({ ...p, priority: i + 1 })))
                          }}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold transition-all ${
                            idx === 0
                              ? 'text-gray-300 cursor-not-allowed bg-gray-50'
                              : 'text-[#5452E4] hover:bg-[#EDEDFF] bg-white border border-[#E5E7EB]'
                          }`}
                        >↑</button>
                        <button
                          type="button"
                          disabled={idx === total - 1}
                          onClick={() => {
                            const arr = [...prefs]
                            ;[arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]]
                            onChange('univ_prefs', arr.map((p, i) => ({ ...p, priority: i + 1 })))
                          }}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold transition-all ${
                            idx === total - 1
                              ? 'text-gray-300 cursor-not-allowed bg-gray-50'
                              : 'text-[#5452E4] hover:bg-[#EDEDFF] bg-white border border-[#E5E7EB]'
                          }`}
                        >↓</button>
                      </div>
                    )}

                    {/* Remove button */}
                    <button
                      type="button"
                      onClick={() => {
                        const updated = prefs
                          .filter(p => p.type !== pref.type)
                          .map((p, i) => ({ ...p, priority: i + 1 }))
                        onChange('univ_prefs', updated)
                      }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                    >×</button>
                  </div>

                  {/* Detail input */}
                  <input
                    type="text"
                    value={pref.detail}
                    onChange={e => {
                      const updated = prefs.map((p, i) =>
                        i === idx ? { ...p, detail: e.target.value } : p
                      )
                      onChange('univ_prefs', updated)
                    }}
                    placeholder={DETAIL_PLACEHOLDERS[pref.type] || 'Add more details...'}
                    className="w-full bg-[#F5F6FF] border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm focus:border-[#5452E4] focus:bg-white transition-all"
                  />
                </div>
              )
            })}
          </div>

          {/* Summary */}
          {!data.univ_equal_priority && prefs.length > 1 && (
            <p className="text-xs text-[#5452E4] font-medium mt-3 text-center">
              🏆 Top priority: <strong>{prefs[0]?.type}</strong>
            </p>
          )}
        </div>
      )}

      {/* No Preference confirmation pill */}
      {noPreference && (
        <div style={{
          marginTop: 10, display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 14px', backgroundColor: '#F0FDF4',
          border: '1px solid #BBF7D0', borderRadius: 10,
        }}>
          <span style={{ color: '#22C55E', fontSize: 16 }}>✓</span>
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#15803D', fontWeight: 500 }}>
            No specific university preference — the AI will optimise purely on fit.
          </span>
          <button
            type="button"
            onClick={() => onChange('no_univ_pref', false)}
            style={{ marginLeft: 'auto', color: '#6B7280', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}
          >×</button>
        </div>
      )}
    </div>
  )
}

export default function Step4Goals({ data, onChange, errors = {} }) {
  const handleChange = (e) => {
    onChange(e.target.name, e.target.value)
  }

  return (
    <div className="step-enter">
      {/* Step header */}
      <div style={{ marginBottom: 28 }}>
        <h2
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: 22,
            fontWeight: 700,
            color: '#1C1B64',
            marginBottom: 6,
          }}
        >
          Study Abroad Goals 🎯
        </h2>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            color: '#6B7280',
            lineHeight: 1.6,
          }}
        >
          The heart of the recommendation — what does this student want to achieve?
        </p>
      </div>

      <CheckboxGroup
        label="Why do they want to study abroad?"
        name="study_motivation"
        value={data.study_motivation}
        onChange={handleChange}
        options={STUDY_MOTIVATIONS}
        required
        hint="Select all that apply"
        error={errors.study_motivation}
      />

      {data.study_motivation?.includes('Other') && (
        <div className="mt-3">
          <label className="block text-sm font-semibold text-[#1C1B64] mb-1.5">
            Please specify <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={2}
            value={data.study_motivation_other || ''}
            onChange={e => onChange('study_motivation_other', e.target.value)}
            placeholder="Describe their motivation for studying abroad..."
            className="w-full border border-[#E5E7EB] rounded-xl px-4 py-3 text-sm focus:border-[#5452E4] resize-none"
          />
        </div>
      )}

      <div style={{ marginBottom: 20 }}>
        <CountryPicker
          label="Country Preference"
          value={data.country_pref}
          onChange={handleChange}
        />
      </div>

      <SelectField
        label="Preferred Course / Programme"
        name="course_pref"
        value={data.course_pref}
        onChange={handleChange}
        options={COURSE_PREFS}
        required
        placeholder="Select programme"
        error={errors.course_pref}
      />

      {(data.course_pref === 'Other Masters' || data.course_pref === 'Other') && (
        <div className="mt-3">
          <label className="block text-sm font-semibold text-[#1C1B64] mb-1.5">
            Please specify the exact course/programme <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={2}
            value={data.course_pref_other || ''}
            onChange={e => onChange('course_pref_other', e.target.value)}
            placeholder="e.g. Master of Supply Chain Management, MSc Robotics..."
            className="w-full border border-[#E5E7EB] rounded-xl px-4 py-3 text-sm focus:border-[#5452E4] resize-none"
          />
        </div>
      )}

      {/* University Preferences — dropdown with checkboxes */}
      <UnivPrefDropdown data={data} onChange={onChange} />

      <RadioGroup
        label="What do they plan to do after graduating?"
        name="post_study"
        value={data.post_study}
        onChange={handleChange}
        options={POST_STUDY_OPTIONS}
        required
        error={errors.post_study}
      />

      <SelectField
        label="Career Goal"
        name="career_goal"
        value={data.career_goal}
        onChange={handleChange}
        options={CAREER_GOALS}
        placeholder="Select goal"
        error={errors.career_goal}
      />
    </div>
  )
}
