import React from 'react'
import SelectField from '../ui/SelectField.jsx'
import RadioGroup from '../ui/RadioGroup.jsx'
import CheckboxGroup from '../ui/CheckboxGroup.jsx'

const BUDGET_OPTIONS = [
  'Up to ₹20L',
  '₹20-30L',
  '₹30-40L',
  '₹40-60L',
  '₹60-80L',
  '₹80L+',
]

const FUNDING_OPTIONS = [
  'Self-funded',
  'Education loan',
  'Parent funding',
  'Scholarship',
  'Part-time work abroad',
  'Combination',
]

const SCHOLARSHIP_OPTIONS = [
  'Actively seeking',
  'Open if available',
  'Not looking',
]

export default function Step5Budget({ data, onChange, errors = {} }) {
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
          Budget & Funding 💰
        </h2>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            color: '#6B7280',
            lineHeight: 1.6,
          }}
        >
          Understanding finances helps us shortlist realistic and achievable destinations.
        </p>
      </div>

      <SelectField
        label="Total Budget for Entire Course (Tuition + Living)"
        name="budget"
        value={data.budget}
        onChange={handleChange}
        options={BUDGET_OPTIONS}
        required
        placeholder="Select budget range"
        error={errors.budget}
      />

      {/* Budget tip box */}
      <div
        style={{
          backgroundColor: '#EDEDFF',
          border: '1px solid #C2C1FF',
          borderRadius: 12,
          padding: '14px 18px',
          marginBottom: 20,
          marginTop: -8,
          display: 'flex',
          alignItems: 'flex-start',
          gap: 10,
        }}
      >
        <span style={{ fontSize: 16, flexShrink: 0 }}>💡</span>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 13,
            color: '#5452E4',
            margin: 0,
            lineHeight: 1.6,
          }}
        >
          <strong>Tip:</strong> Include tuition + living + travel costs when estimating.
          Most countries require showing 1-year funds upfront for the visa.
        </p>
      </div>

      <CheckboxGroup
        label="How are they planning to fund this?"
        name="funding"
        value={data.funding}
        onChange={handleChange}
        options={FUNDING_OPTIONS}
        required
        hint="Select all that apply"
        error={errors.funding}
      />

      <RadioGroup
        label="Open to part-time work while studying?"
        name="parttime"
        value={data.parttime}
        onChange={handleChange}
        options={['Yes', 'No', 'Maybe']}
        error={errors.parttime}
      />

      <SelectField
        label="Scholarship Interest"
        name="scholarship"
        value={data.scholarship}
        onChange={handleChange}
        options={SCHOLARSHIP_OPTIONS}
        placeholder="Select interest level"
        error={errors.scholarship}
      />
    </div>
  )
}
