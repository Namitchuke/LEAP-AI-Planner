import React from 'react'
import FormField from '../ui/FormField.jsx'
import SelectField from '../ui/SelectField.jsx'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const YEARS = ['2025', '2026', '2027']

const DECISION_STAGES = [
  'Just Exploring',
  'Shortlisting Countries',
  'Shortlisting Universities',
  'Ready to Apply',
  'Already Applied',
]

const GAP_YEARS = ['None', '1 year', '2 years', 'More than 2 years']

const TEST_STATUSES = [
  'Have Score',
  'Booked – Not Appeared',
  'Preparing',
  'Not Started Yet',
]

const TEST_TYPES = [
  'IELTS',
  'TOEFL',
  'PTE Academic',
  'Duolingo (DET)',
  'Multiple',
]

export default function Step6IntakeTest({ data, onChange, errors = {} }) {
  const handleChange = (e) => {
    onChange(e.target.name, e.target.value)
  }

  const showTestType = data.test_status && data.test_status !== 'Not Started Yet'
  const showTestScore = data.test_status === 'Have Score'

  // Questions management
  const questions = Array.isArray(data.questions) ? data.questions : ['']
  const MAX_QUESTIONS = 5

  const handleQuestionChange = (index, value) => {
    const updated = [...questions]
    updated[index] = value
    onChange('questions', updated)
  }

  const addQuestion = () => {
    if (questions.length < MAX_QUESTIONS) {
      onChange('questions', [...questions, ''])
    }
  }

  const removeQuestion = (index) => {
    const updated = questions.filter((_, i) => i !== index)
    onChange('questions', updated.length === 0 ? [''] : updated)
  }

  const filledCount = questions.filter(q => q.trim()).length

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
          Intake & English Test 📅
        </h2>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            color: '#6B7280',
            lineHeight: 1.6,
          }}
        >
          Final details to build a precise, timeline-ready plan.
        </p>
      </div>

      {/* Section 1: Target Intake */}
      <div
        style={{
          marginBottom: 24,
          padding: '20px 24px',
          backgroundColor: '#FAFAFE',
          borderRadius: 14,
          border: '1px solid #E5E7EB',
        }}
      >
        <h3
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: 15,
            fontWeight: 700,
            color: '#1C1B64',
            marginBottom: 16,
          }}
        >
          🗓 Target Intake
        </h3>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0 20px',
          }}
        >
          <SelectField
            label="Preferred Intake Month"
            name="intake_month"
            value={data.intake_month}
            onChange={handleChange}
            options={MONTHS}
            placeholder="Select month"
            error={errors.intake_month}
          />

          <SelectField
            label="Year"
            name="intake_year"
            value={data.intake_year}
            onChange={handleChange}
            options={YEARS}
            placeholder="Select year"
            error={errors.intake_year}
          />
        </div>

        <SelectField
          label="Where are they in the decision process?"
          name="decision_stage"
          value={data.decision_stage}
          onChange={handleChange}
          options={DECISION_STAGES}
          placeholder="Select stage"
          error={errors.decision_stage}
        />

        <SelectField
          label="Gap Years (if any)"
          name="gap_years"
          value={data.gap_years}
          onChange={handleChange}
          options={GAP_YEARS}
          placeholder="Select gap years"
          error={errors.gap_years}
        />
      </div>

      {/* Section 2: English Test */}
      <div
        style={{
          marginBottom: 24,
          padding: '20px 24px',
          backgroundColor: '#FAFAFE',
          borderRadius: 14,
          border: '1px solid #E5E7EB',
        }}
      >
        <h3
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: 15,
            fontWeight: 700,
            color: '#1C1B64',
            marginBottom: 16,
          }}
        >
          🌐 English Language Test
        </h3>

        <SelectField
          label="English Test Status"
          name="test_status"
          value={data.test_status}
          onChange={handleChange}
          options={TEST_STATUSES}
          required
          placeholder="Select status"
          error={errors.test_status}
        />

        {showTestType && (
          <SelectField
            label="Test Type"
            name="test_type"
            value={data.test_type}
            onChange={handleChange}
            options={TEST_TYPES}
            placeholder="Select test"
            error={errors.test_type}
          />
        )}

        {showTestScore && (
          <FormField
            label="Test Score"
            name="test_score"
            type="text"
            value={data.test_score}
            onChange={handleChange}
            placeholder="e.g. 7.0 or 6.5"
            hint="Enter your overall band score / total score"
            error={errors.test_score}
          />
        )}
      </div>

      {/* Section 3: Questions Asked */}
      <div
        style={{
          padding: '20px 24px',
          backgroundColor: '#FAFAFE',
          borderRadius: 14,
          border: '1px solid #E5E7EB',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 6,
          }}
        >
          <h3
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 15,
              fontWeight: 700,
              color: '#1C1B64',
            }}
          >
            ❓ Questions Asked on the Call
          </h3>
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 12,
              color: filledCount > 0 ? '#5452E4' : '#9CA3AF',
              fontWeight: 600,
            }}
          >
            {filledCount} / {MAX_QUESTIONS} questions
          </span>
        </div>

        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 13,
            color: '#6B7280',
            marginBottom: 16,
          }}
        >
          Enter questions verbatim — these will be specifically answered in the generated plan.
        </p>

        {questions.map((q, index) => (
          <div
            key={index}
            style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 10 }}
          >
            <div
              style={{
                flexShrink: 0,
                width: 24,
                height: 24,
                borderRadius: '50%',
                backgroundColor: '#EDEDFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 10,
              }}
            >
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#5452E4',
                }}
              >
                {index + 1}
              </span>
            </div>

            <input
              type="text"
              value={q}
              onChange={(e) => handleQuestionChange(index, e.target.value)}
              placeholder={`Question ${index + 1}...`}
              style={{
                flex: 1,
                border: '1.5px solid #E5E7EB',
                borderRadius: 10,
                padding: '10px 14px',
                fontSize: 13,
                fontFamily: 'Inter, sans-serif',
                color: '#1C1B64',
                backgroundColor: 'white',
                outline: 'none',
                transition: 'border-color 0.2s, box-shadow 0.2s',
              }}
              onFocus={e => {
                e.target.style.borderColor = '#5452E4'
                e.target.style.boxShadow = '0 0 0 3px rgba(84,82,228,0.15)'
              }}
              onBlur={e => {
                e.target.style.borderColor = '#E5E7EB'
                e.target.style.boxShadow = 'none'
              }}
            />

            {/* Remove button — only show if more than 1 question OR if it's not the first empty */}
            {(questions.length > 1 || q.trim()) && (
              <button
                type="button"
                onClick={() => removeQuestion(index)}
                style={{
                  flexShrink: 0,
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  border: '1.5px solid #FCA5A5',
                  backgroundColor: '#FFF5F5',
                  color: '#EF4444',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  marginTop: 6,
                  outline: 'none',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.backgroundColor = '#FEE2E2'
                  e.currentTarget.style.borderColor = '#EF4444'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.backgroundColor = '#FFF5F5'
                  e.currentTarget.style.borderColor = '#FCA5A5'
                }}
                title="Remove question"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>
        ))}

        {/* Add question button */}
        {questions.length < MAX_QUESTIONS && (
          <button
            type="button"
            onClick={addQuestion}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              marginTop: 4,
              padding: '8px 16px',
              borderRadius: 10,
              border: '1.5px dashed #C2C1FF',
              backgroundColor: 'transparent',
              color: '#5452E4',
              fontFamily: 'Inter, sans-serif',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#EDEDFF'
              e.currentTarget.style.borderColor = '#5452E4'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'transparent'
              e.currentTarget.style.borderColor = '#C2C1FF'
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Question
          </button>
        )}
      </div>
    </div>
  )
}
