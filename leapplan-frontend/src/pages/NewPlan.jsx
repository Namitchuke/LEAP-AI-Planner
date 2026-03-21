import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import StepProgress from '../components/StepProgress.jsx'
import LoadingPlan from '../components/LoadingPlan.jsx'
import Step1StudentInfo from '../components/steps/Step1StudentInfo.jsx'
import Step2Academic from '../components/steps/Step2Academic.jsx'
import Step3WorkExp from '../components/steps/Step3WorkExp.jsx'
import Step4Goals from '../components/steps/Step4Goals.jsx'
import Step5Budget from '../components/steps/Step5Budget.jsx'
import Step6IntakeTest from '../components/steps/Step6IntakeTest.jsx'
import { generatePlan } from '../api/client.js'

const TOTAL_STEPS = 6

const INITIAL_FORM_DATA = {
  student_name: '',
  counsellor_name: '',
  ug_course: '',
  college_tier: '',
  cgpa: '',
  grad_year: '',
  backlogs: '',
  ug_motivation: [],
  ug_motivation_other: '',
  exp_type: '',
  internship_months: '',
  total_exp: '',
  role_cat: '',
  role_cat_other: '',
  field_switch: '',
  switch_reason: '',
  exp_nature: [],
  exp_nature_other: '',
  study_motivation: [],
  study_motivation_other: '',
  country_pref: [],
  course_pref: '',
  course_pref_other: '',
  univ_pref: '',
  univ_prefs: [],
  univ_equal_priority: false,
  no_univ_pref: false,
  post_study: '',
  career_goal: '',
  budget: '',
  funding: [],
  parttime: '',
  scholarship: '',
  intake_month: 'September',
  intake_year: '2026',
  decision_stage: '',
  gap_years: '',
  test_status: '',
  test_type: '',
  test_score: '',
  questions: [''],
}

function validateStep(step, formData) {
  const errors = {}

  if (step === 0) {
    if (!formData.student_name.trim()) errors.student_name = 'Student name is required'
    if (!formData.counsellor_name.trim()) errors.counsellor_name = 'Counsellor name is required'
  }

  if (step === 1) {
    if (!formData.ug_course) errors.ug_course = 'Please select a course'
    if (!formData.college_tier) errors.college_tier = 'Please select college tier'
    if (!formData.cgpa.trim()) errors.cgpa = 'CGPA / percentage is required'
    if (!formData.grad_year) {
      errors.grad_year = 'Please enter graduation year'
    } else {
      const yr = Number(formData.grad_year)
      if (isNaN(yr) || yr < 1000 || yr > 9999) {
        errors.grad_year = 'Enter a valid 4-digit year between 1000 and 9999'
      }
    }
    if (formData.backlogs === '' || formData.backlogs === null || formData.backlogs === undefined)
      errors.backlogs = 'Please enter number of backlogs'
  }

  if (step === 2) {
    if (!formData.exp_type) errors.exp_type = 'Please select employment status'
  }

  if (step === 3) {
    if (!formData.study_motivation || formData.study_motivation.length === 0)
      errors.study_motivation = 'Select at least one motivation'
    if (!formData.course_pref) errors.course_pref = 'Please select a preferred programme'
    if (!formData.post_study) errors.post_study = 'Please select post-study plan'
  }

  if (step === 4) {
    if (!formData.budget) errors.budget = 'Please select a budget range'
    if (!formData.funding || formData.funding.length === 0)
      errors.funding = 'Select at least one funding option'
  }

  if (step === 5) {
    if (!formData.test_status) errors.test_status = 'Please select English test status'
  }

  return errors
}

function ErrorToast({ message, onDismiss }) {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: '#1C1B64',
        color: 'white',
        padding: '14px 24px',
        borderRadius: 12,
        fontFamily: 'Inter, sans-serif',
        fontSize: 14,
        fontWeight: 500,
        boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        maxWidth: '90vw',
        animation: 'slideIn 0.3s ease',
      }}
    >
      <span style={{ fontSize: 16 }}>⚠️</span>
      <span>{message}</span>
      <button
        onClick={onDismiss}
        style={{
          background: 'none',
          border: 'none',
          color: 'rgba(255,255,255,0.6)',
          cursor: 'pointer',
          fontSize: 18,
          lineHeight: 1,
          padding: 0,
          marginLeft: 4,
        }}
      >
        ×
      </button>
    </div>
  )
}

const MONTH_SHORT_TO_FULL = {
  Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April',
  May: 'May', Jun: 'June', Jul: 'July', Aug: 'August',
  Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December',
}

function mapProfileToFormData(profile) {
  if (!profile) return INITIAL_FORM_DATA
  // Parse intake "Sep 2025" → month + year
  let intake_month = 'September', intake_year = '2026'
  if (profile.intake) {
    const parts = profile.intake.split(' ')
    if (parts.length === 2) {
      const shortKey = Object.keys(MONTH_SHORT_TO_FULL).find(
        k => k.toLowerCase() === parts[0]?.toLowerCase().slice(0, 3)
      )
      intake_month = MONTH_SHORT_TO_FULL[shortKey] || parts[0]
      intake_year = parts[1]
    }
  }
  // Parse internship months if applicable
  const internship_months =
    profile.exp_type === 'Internship Only' && profile.total_exp
      ? profile.total_exp.replace(/\D/g, '')
      : ''

  return {
    ...INITIAL_FORM_DATA,
    student_name: profile.student_name || '',
    counsellor_name: profile.counsellor_name || '',
    ug_course: profile.ug_course || '',
    college_tier: profile.college_tier || '',
    cgpa: profile.cgpa || '',
    grad_year: profile.grad_year || '',
    backlogs: profile.backlogs || '',
    ug_motivation: profile.ug_motivation || [],
    exp_type: profile.exp_type || '',
    internship_months,
    total_exp: profile.exp_type === 'Internship Only' ? '' : (profile.total_exp || ''),
    role_cat: profile.role_cat || '',
    field_switch: profile.field_switch || '',
    switch_reason: profile.switch_reason || '',
    exp_nature: profile.exp_nature || [],
    study_motivation: profile.study_motivation || [],
    country_pref: profile.country_pref || [],
    course_pref: profile.course_pref || '',
    univ_pref: profile.univ_pref || '',
    univ_prefs: [],        // let counsellor re-select (lossy round-trip)
    univ_equal_priority: false,
    post_study: profile.post_study || '',
    career_goal: profile.career_goal || '',
    budget: profile.budget || '',
    funding: profile.funding || [],
    parttime: profile.parttime || '',
    scholarship: profile.scholarship || '',
    intake_month,
    intake_year,
    decision_stage: profile.decision_stage || '',
    gap_years: profile.gap_years || '',
    test_status: profile.test_status || '',
    test_type: profile.test_type || '',
    test_score: profile.test_score || '',
    questions: profile.questions?.length ? profile.questions : [''],
  }
}

export default function NewPlan() {
  const navigate = useNavigate()
  const location = useLocation()
  const editProfile = location.state?.editProfile || null
  const editingName = location.state?.editingName || null

  const [currentStep, setCurrentStep] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState(null)
  const [formData, setFormData] = useState(() =>
    editProfile ? mapProfileToFormData(editProfile) : INITIAL_FORM_DATA
  )

  const updateField = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }))
    // Clear error for this field when user updates it
    if (errors[key]) {
      setErrors(prev => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  const handleNext = () => {
    const stepErrors = validateStep(currentStep, formData)
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors)
      // Scroll to top of form to show errors
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setErrors({})
    setCurrentStep(prev => prev + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleBack = () => {
    setErrors({})
    setCurrentStep(prev => prev - 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async () => {
    const stepErrors = validateStep(currentStep, formData)
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors)
      return
    }

    // Build payload
    const filteredQuestions = (formData.questions || []).filter(q => q.trim())

    const payload = {
      ...formData,
      intake: `${formData.intake_month.slice(0, 3)} ${formData.intake_year}`,
      questions: filteredQuestions,
      // Convert univ_prefs array to readable string for backend
      univ_pref: formData.no_univ_pref
        ? 'No Preference'
        : formData.univ_equal_priority
          ? `Equal Priority: ${(formData.univ_prefs||[]).map(p => p.detail ? `${p.type} (${p.detail})` : p.type).join(', ')}`
          : (formData.univ_prefs||[]).length > 0
            ? (formData.univ_prefs||[]).map((p, i) => `#${i+1} ${p.type}${p.detail ? `: ${p.detail}` : ''}`).join('; ')
            : 'No Preference',
      total_exp: formData.exp_type === 'Internship Only' ? `${formData.internship_months} months` : formData.total_exp,
      // Include all _other fields
      ug_motivation_other: formData.ug_motivation_other || '',
      study_motivation_other: formData.study_motivation_other || '',
      course_pref_other: formData.course_pref_other || '',
      role_cat_other: formData.role_cat_other || '',
      exp_nature_other: formData.exp_nature_other || '',
    }

    // Remove the split intake fields (backend uses combined 'intake')
    delete payload.intake_month
    delete payload.intake_year

    setIsLoading(true)
    setApiError(null)

    try {
      const result = await generatePlan(payload)
      const planId = result.plan_id || result.id
      navigate(`/plans/${planId}`)
    } catch (err) {
      setIsLoading(false)
      setApiError(err.message || 'Failed to generate plan. Please try again.')
    }
  }

  // Show loading screen while generating
  if (isLoading) {
    return <LoadingPlan />
  }

  const isLastStep = currentStep === TOTAL_STEPS - 1
  const hasErrors = Object.keys(errors).length > 0

  const STEPS_CONFIG = [
    <Step1StudentInfo key={0} data={formData} onChange={updateField} errors={errors} />,
    <Step2Academic key={1} data={formData} onChange={updateField} errors={errors} />,
    <Step3WorkExp key={2} data={formData} onChange={updateField} errors={errors} />,
    <Step4Goals key={3} data={formData} onChange={updateField} errors={errors} />,
    <Step5Budget key={4} data={formData} onChange={updateField} errors={errors} />,
    <Step6IntakeTest key={5} data={formData} onChange={updateField} errors={errors} />,
  ]

  return (
    <div style={{ backgroundColor: '#F5F6FF', minHeight: '100vh' }}>
      <div
        style={{
          maxWidth: 800,
          margin: '0 auto',
          padding: '32px 16px 100px',
        }}
      >
        {/* Page title */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          {editingName && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: '#EEF2FF', borderRadius: 20, padding: '5px 16px',
              marginBottom: 12,
            }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#5452E4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#5452E4', fontWeight: 600 }}>
                Editing plan for {editingName}
              </span>
            </div>
          )}
          <h1
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 26,
              fontWeight: 800,
              color: '#1C1B64',
              marginBottom: 6,
            }}
          >
            {editingName ? 'Edit & Regenerate Plan' : 'Generate New Plan'}
          </h1>
          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 14,
              color: '#6B7280',
            }}
          >
            {editingName
              ? 'Update the profile details below and regenerate an updated plan.'
              : 'Fill in the student profile across 6 steps to generate their AI-powered roadmap.'}
          </p>
        </div>

        {/* Step Progress */}
        <StepProgress currentStep={currentStep} />

        {/* Validation error summary */}
        {hasErrors && (
          <div
            style={{
              backgroundColor: '#FFF5F5',
              border: '1.5px solid #FCA5A5',
              borderRadius: 12,
              padding: '12px 18px',
              marginBottom: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              maxWidth: 720,
              margin: '0 auto 16px',
            }}
          >
            <span style={{ fontSize: 16 }}>⚠️</span>
            <p
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 13,
                color: '#DC2626',
                margin: 0,
              }}
            >
              Please fill in all required fields before continuing.
            </p>
          </div>
        )}

        {/* Form card */}
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: 20,
            padding: '32px',
            boxShadow: '0 4px 24px rgba(84,82,228,0.08)',
            border: '1.5px solid #F3F4F6',
            maxWidth: 720,
            margin: '0 auto',
          }}
        >
          {STEPS_CONFIG[currentStep]}
        </div>

        {/* Navigation bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            maxWidth: 720,
            margin: '20px auto 0',
            gap: 12,
          }}
        >
          {/* Back button */}
          <button
            onClick={handleBack}
            disabled={currentStep === 0}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '12px 20px',
              borderRadius: 12,
              border: '1.5px solid #E5E7EB',
              backgroundColor: 'white',
              color: currentStep === 0 ? '#D1D5DB' : '#4B5563',
              fontFamily: 'Inter, sans-serif',
              fontSize: 14,
              fontWeight: 600,
              cursor: currentStep === 0 ? 'not-allowed' : 'pointer',
              outline: 'none',
              transition: 'all 0.18s ease',
            }}
            onMouseEnter={e => {
              if (currentStep > 0) {
                e.currentTarget.style.borderColor = '#5452E4'
                e.currentTarget.style.color = '#5452E4'
              }
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = '#E5E7EB'
              e.currentTarget.style.color = currentStep === 0 ? '#D1D5DB' : '#4B5563'
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back
          </button>

          {/* Step indicator (center) */}
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 13,
              color: '#9CA3AF',
              fontWeight: 500,
            }}
          >
            Step {currentStep + 1} of {TOTAL_STEPS}
          </span>

          {/* Next / Submit button */}
          {isLastStep ? (
            <button
              onClick={handleSubmit}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '14px 28px',
                borderRadius: 12,
                border: 'none',
                backgroundColor: '#F97316',
                color: 'white',
                fontFamily: 'Inter, sans-serif',
                fontSize: 15,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(249,115,22,0.35)',
                transition: 'all 0.2s ease',
                outline: 'none',
                letterSpacing: '0.2px',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = '#EA6C0B'
                e.currentTarget.style.boxShadow = '0 6px 24px rgba(249,115,22,0.5)'
                e.currentTarget.style.transform = 'translateY(-1px)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = '#F97316'
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(249,115,22,0.35)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              {editingName ? 'Regenerate Plan 🔄' : 'Generate Plan 🚀'}
            </button>
          ) : (
            <button
              onClick={handleNext}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 24px',
                borderRadius: 12,
                border: 'none',
                background: 'linear-gradient(135deg, #5452E4 0%, #807EFC 100%)',
                color: 'white',
                fontFamily: 'Inter, sans-serif',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(84,82,228,0.3)',
                transition: 'all 0.2s ease',
                outline: 'none',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.boxShadow = '0 6px 24px rgba(84,82,228,0.45)'
                e.currentTarget.style.transform = 'translateY(-1px)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(84,82,228,0.3)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              Continue
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* API Error toast */}
      {apiError && (
        <ErrorToast
          message={apiError}
          onDismiss={() => setApiError(null)}
        />
      )}
    </div>
  )
}
