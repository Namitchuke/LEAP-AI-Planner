import React from 'react'
import FormField from '../ui/FormField.jsx'

export default function Step1StudentInfo({ data, onChange, errors = {} }) {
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
          Let's start with the basics 👋
        </h2>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            color: '#6B7280',
            lineHeight: 1.6,
          }}
        >
          Enter the student and counsellor details to personalise the plan.
        </p>
      </div>

      {/* Info note */}
      <div
        style={{
          backgroundColor: '#EDEDFF',
          borderRadius: 12,
          padding: '12px 16px',
          marginBottom: 24,
          display: 'flex',
          alignItems: 'flex-start',
          gap: 10,
        }}
      >
        <span style={{ fontSize: 16 }}>💡</span>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 13,
            color: '#5452E4',
            margin: 0,
          }}
        >
          This information will appear on the cover page of the generated plan PDF.
        </p>
      </div>

      {/* Fields */}
      <FormField
        label="Student Name"
        name="student_name"
        type="text"
        value={data.student_name}
        onChange={handleChange}
        placeholder="e.g. Priya Sharma"
        required
        error={errors.student_name}
        hint="Full name as it should appear on the plan"
      />

      <FormField
        label="Counsellor Name"
        name="counsellor_name"
        type="text"
        value={data.counsellor_name}
        onChange={handleChange}
        placeholder="Your name"
        required
        error={errors.counsellor_name}
        hint="Your name as the M8 counsellor preparing this plan"
      />
    </div>
  )
}
