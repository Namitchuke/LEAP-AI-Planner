import React from 'react'
import FormField from '../ui/FormField.jsx'
import SelectField from '../ui/SelectField.jsx'
import CheckboxGroup from '../ui/CheckboxGroup.jsx'

const UG_COURSES = [
  'Engineering',
  'Commerce',
  'Science',
  'Arts',
  'Medicine',
  'Law',
  'Design',
  'Other',
]

const COLLEGE_TIERS = [
  'IIT/NIT/IIM (Tier 1)',
  'Top Private (Tier 2)',
  'State University',
  'Other',
]

const UG_MOTIVATIONS = [
  'Passion for the field',
  'Job prospects',
  'Family pressure',
  'Entrance rank',
  'Peer influence',
  'Other',
]

export default function Step2Academic({ data, onChange, errors = {} }) {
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
          Academic Background 🎓
        </h2>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            color: '#6B7280',
            lineHeight: 1.6,
          }}
        >
          Helps us understand the student's educational foundation.
        </p>
      </div>

      {/* Two-column grid for desktop */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '0 20px',
        }}
      >
        <SelectField
          label="UG Course / Stream"
          name="ug_course"
          value={data.ug_course}
          onChange={handleChange}
          options={UG_COURSES}
          required
          placeholder="Select stream"
          error={errors.ug_course}
        />

        <SelectField
          label="College Tier"
          name="college_tier"
          value={data.college_tier}
          onChange={handleChange}
          options={COLLEGE_TIERS}
          required
          placeholder="Select tier"
          error={errors.college_tier}
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '0 20px',
        }}
      >
        <FormField
          label="CGPA / Percentage"
          name="cgpa"
          type="text"
          value={data.cgpa}
          onChange={handleChange}
          placeholder="e.g. 7.5 or 72%"
          required
          error={errors.cgpa}
          hint="Enter CGPA (out of 10) or percentage"
        />

        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1C1B64', marginBottom: 6, fontFamily: 'Inter, sans-serif' }}>
            Graduation Year <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            type="text"
            inputMode="numeric"
            name="grad_year"
            value={data.grad_year}
            onChange={e => {
              // Allow only digits, max 4 chars
              const val = e.target.value.replace(/\D/g, '').slice(0, 4)
              onChange('grad_year', val)
            }}
            onBlur={e => {
              const val = e.target.value
              const num = Number(val)
              if (val && (num < 1000 || num > 9999)) {
                onChange('grad_year', '')   // clear invalid value
              }
              e.target.style.borderColor = '#E5E7EB'
            }}
            placeholder="e.g. 2022"
            maxLength={4}
            style={{
              width: '100%',
              border: errors.grad_year ? '1.5px solid #ef4444' : '1.5px solid #E5E7EB',
              borderRadius: 12,
              padding: '12px 16px', fontSize: 14, fontFamily: 'Inter, sans-serif',
              outline: 'none', transition: 'border-color 0.2s',
              MozAppearance: 'textfield',
            }}
            onFocus={e => e.target.style.borderColor = '#5452E4'}
          />
          <p style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>4-digit year (1000 – 9999)</p>
          {errors.grad_year && <p style={{ fontSize: 11, color: '#ef4444', marginTop: 4 }}>{errors.grad_year}</p>}
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1C1B64', marginBottom: 6, fontFamily: 'Inter, sans-serif' }}>
          Number of Backlogs <span style={{ color: '#ef4444' }}>*</span>
        </label>
        <input
          type="number"
          name="backlogs"
          value={data.backlogs}
          onChange={e => {
            const val = e.target.value
            const num = Number(val)
            if (val === '' || (num >= 0 && num <= 100 && val.length <= 3)) {
              onChange('backlogs', val)
            }
          }}
          onKeyDown={e => {
            const val = e.currentTarget.value
            const num = Number(val + e.key)
            if (!['Backspace','Delete','ArrowLeft','ArrowRight','Tab'].includes(e.key)) {
              if (val.length >= 3 || num > 100) e.preventDefault()
            }
          }}
          placeholder="e.g. 0"
          min="0"
          max="100"
          style={{
            width: '100%', border: '1.5px solid #E5E7EB', borderRadius: 12,
            padding: '12px 16px', fontSize: 14, fontFamily: 'Inter, sans-serif',
            outline: 'none', transition: 'border-color 0.2s',
          }}
          onFocus={e => e.target.style.borderColor = '#5452E4'}
          onBlur={e => e.target.style.borderColor = '#E5E7EB'}
        />
        <p style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>Enter a value between 0 and 100</p>
        {errors.backlogs && <p style={{ fontSize: 11, color: '#ef4444', marginTop: 4 }}>{errors.backlogs}</p>}
      </div>

      <CheckboxGroup
        label="Why did they choose this UG course?"
        name="ug_motivation"
        value={data.ug_motivation}
        onChange={handleChange}
        options={UG_MOTIVATIONS}
        hint="Select all that apply"
      />

      {data.ug_motivation?.includes('Other') && (
        <div className="mt-3">
          <label className="block text-sm font-semibold text-[#1C1B64] mb-1.5">
            Please specify your reason <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={3}
            value={data.ug_motivation_other || ''}
            onChange={e => onChange('ug_motivation_other', e.target.value)}
            placeholder="Describe the reason why they chose this UG course..."
            className="w-full border border-[#E5E7EB] rounded-xl px-4 py-3 text-sm focus:border-[#5452E4] focus:shadow-focus resize-none"
          />
        </div>
      )}
    </div>
  )
}
