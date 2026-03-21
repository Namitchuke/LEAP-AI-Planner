import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getPlan } from '../api/client.js'

const FLAGS = {
  USA: '🇺🇸',
  Canada: '🇨🇦',
  UK: '🇬🇧',
  Ireland: '🇮🇪',
  Australia: '🇦🇺',
  'New Zealand': '🇳🇿',
  UAE: '🇦🇪',
  Singapore: '🇸🇬',
}

const PILL_COLORS = [
  { bg: 'rgba(65,105,225,0.15)',  border: 'rgba(65,105,225,0.45)',  text: '#ffffff' },
  { bg: 'rgba(34,197,94,0.12)',   border: 'rgba(34,197,94,0.45)',   text: '#ffffff' },
  { bg: 'rgba(168,85,247,0.12)', border: 'rgba(168,85,247,0.45)', text: '#ffffff' },
  { bg: 'rgba(245,158,11,0.12)',  border: 'rgba(245,158,11,0.45)',  text: '#ffffff' },
  { bg: 'rgba(14,165,233,0.12)',  border: 'rgba(14,165,233,0.45)',  text: '#ffffff' },
]

function formatDate(dateStr) {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

function SkeletonLoader() {
  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
      {/* Skeleton top bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
        <div style={{ width: 80, height: 36, backgroundColor: '#E5E7EB', borderRadius: 10 }} />
        <div style={{ width: 200, height: 28, backgroundColor: '#E5E7EB', borderRadius: 8 }} />
      </div>
      {/* Skeleton content blocks */}
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} style={{ marginBottom: 20 }}>
          <div
            style={{
              width: `${70 + Math.random() * 25}%`,
              height: 18,
              backgroundColor: '#E5E7EB',
              borderRadius: 6,
              marginBottom: 10,
              animation: 'pulse 1.5s ease-in-out infinite',
            }}
          />
          <div
            style={{
              width: '100%',
              height: 12,
              backgroundColor: '#F3F4F6',
              borderRadius: 6,
              marginBottom: 6,
              animation: 'pulse 1.5s ease-in-out infinite',
            }}
          />
          <div
            style={{
              width: '85%',
              height: 12,
              backgroundColor: '#F3F4F6',
              borderRadius: 6,
              animation: 'pulse 1.5s ease-in-out infinite',
            }}
          />
        </div>
      ))}
    </div>
  )
}

export default function PlanView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const planRef = useRef(null)

  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (id) loadPlan(id)
  }, [id])

  async function loadPlan(planId) {
    try {
      setLoading(true)
      setError(null)
      const data = await getPlan(planId)
      setPlan(data)
    } catch (err) {
      setError(err.message || 'Failed to load plan.')
    } finally {
      setLoading(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  if (loading) return <SkeletonLoader />

  if (error) {
    return (
      <div
        style={{
          maxWidth: 600,
          margin: '80px auto',
          padding: '0 24px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            backgroundColor: '#FFF5F5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 32,
            margin: '0 auto 20px',
          }}
        >
          ⚠️
        </div>
        <h2
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: 22,
            fontWeight: 700,
            color: '#1C1B64',
            marginBottom: 10,
          }}
        >
          Plan not found
        </h2>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            color: '#6B7280',
            marginBottom: 28,
          }}
        >
          {error}
        </p>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '12px 24px',
            borderRadius: 12,
            border: 'none',
            backgroundColor: '#5452E4',
            color: 'white',
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            outline: 'none',
          }}
        >
          ← Back to Dashboard
        </button>
      </div>
    )
  }

  const countries = Array.isArray(plan.top_countries) ? plan.top_countries : []

  return (
    <div style={{ backgroundColor: '#080D17', minHeight: '100vh' }}>
      {/* Top bar */}
      <div
        className="no-print"
        style={{
          backgroundColor: '#0F1629',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          padding: '16px 24px',
          position: 'sticky',
          top: 80,
          zIndex: 40,
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          {/* Left: back + student info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 10,
                border: '1.5px solid #E5E7EB',
                backgroundColor: 'white',
                color: '#4B5563',
                fontFamily: 'Inter, sans-serif',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
                transition: 'all 0.15s ease',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = '#5452E4'
                e.currentTarget.style.color = '#5452E4'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = '#E5E7EB'
                e.currentTarget.style.color = '#4B5563'
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              All Plans
            </button>

            <div>
              <h2
                style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontSize: 17,
                  fontWeight: 700,
                  color: '#ffffff',
                  marginBottom: 4,
                }}
              >
                {plan.student_name}
              </h2>
              {countries.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {countries.map((country, i) => {
                    const colors = PILL_COLORS[i % PILL_COLORS.length]
                    return (
                      <span
                        key={i}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '2px 9px',
                          borderRadius: 100,
                          fontSize: 11,
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: 500,
                          backgroundColor: colors.bg,
                          border: `1px solid ${colors.border}`,
                          color: colors.text,
                        }}
                      >
                        {FLAGS[country] || '🌍'} {country}
                      </span>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: date + actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {plan.created_at && (
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 12,
                  color: '#9CA3AF',
                  whiteSpace: 'nowrap',
                }}
              >
                {formatDate(plan.created_at)}
              </span>
            )}

            {/* Edit & Regenerate */}
            <button
              onClick={() => navigate('/new', {
                state: { editProfile: plan.profile_data, editingName: plan.student_name }
              })}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 16px',
                borderRadius: 10,
                border: '1.5px solid #5452E4',
                backgroundColor: '#FAFAFE',
                color: '#5452E4',
                fontFamily: 'Inter, sans-serif',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
                transition: 'all 0.15s ease',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = '#5452E4'
                e.currentTarget.style.color = 'white'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = '#FAFAFE'
                e.currentTarget.style.color = '#5452E4'
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Edit & Regenerate
            </button>

            <button
              onClick={handlePrint}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 16px',
                borderRadius: 10,
                border: '1.5px solid #E5E7EB',
                backgroundColor: 'white',
                color: '#4B5563',
                fontFamily: 'Inter, sans-serif',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
                transition: 'all 0.15s ease',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = '#5452E4'
                e.currentTarget.style.color = '#5452E4'
                e.currentTarget.style.backgroundColor = '#FAFAFE'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = '#E5E7EB'
                e.currentTarget.style.color = '#4B5563'
                e.currentTarget.style.backgroundColor = 'white'
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
              Download Plan
            </button>
          </div>
        </div>
      </div>

      {/* Plan HTML — full width, dark themed */}
      <div
        ref={planRef}
        className="plan-content"
        dangerouslySetInnerHTML={{ __html: plan.html || plan.content || '' }}
        style={{ display: 'block' }}
      />
    </div>
  )
}
