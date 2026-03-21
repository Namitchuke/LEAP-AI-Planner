import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { listPlans, deletePlan } from '../api/client.js'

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

const COUNTRY_COLORS = [
  { border: 'rgba(65,105,225,0.4)', glow: 'rgba(65,105,225,0.15)' },
  { border: 'rgba(34,197,94,0.4)', glow: 'rgba(34,197,94,0.1)' },
  { border: 'rgba(168,85,247,0.4)', glow: 'rgba(168,85,247,0.1)' },
]

function formatDate(dateStr) {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

function DeleteConfirmModal({ planName, onConfirm, onCancel, loading }) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        backgroundColor: 'rgba(0,0,0,0.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '24px',
      }}
      onClick={onCancel}
    >
      <div
        style={{
          backgroundColor: '#0F1629',
          border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: 20,
          padding: '32px 28px',
          maxWidth: 400,
          width: '100%',
          textAlign: 'center',
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{
          width: 60, height: 60, borderRadius: '50%',
          backgroundColor: 'rgba(239,68,68,0.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28, margin: '0 auto 20px',
        }}>🗑️</div>
        <h3 style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 10,
        }}>Delete this plan?</h3>
        <p style={{
          fontFamily: 'Inter, sans-serif', fontSize: 14,
          color: 'rgba(255,255,255,0.55)', lineHeight: 1.6, marginBottom: 28,
        }}>
          This will permanently delete <strong style={{ color: '#fff' }}>{planName}'s</strong> plan. This action cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={onCancel}
            style={{
              flex: 1, padding: '11px 0', borderRadius: 10,
              border: '1.5px solid rgba(255,255,255,0.15)',
              backgroundColor: 'transparent', color: 'rgba(255,255,255,0.7)',
              fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600, cursor: 'pointer',
            }}
          >Cancel</button>
          <button
            onClick={onConfirm}
            disabled={loading}
            style={{
              flex: 1, padding: '11px 0', borderRadius: 10,
              border: 'none', backgroundColor: '#EF4444',
              color: 'white', fontFamily: 'Inter, sans-serif',
              fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >{loading ? 'Deleting…' : 'Delete Plan'}</button>
        </div>
      </div>
    </div>
  )
}

function PlanCard({ plan, onClick, onDelete }) {
  const countries = Array.isArray(plan.top_countries) ? plan.top_countries : []

  return (
    <div
      style={{
        backgroundColor: '#0F1629',
        borderRadius: 20,
        padding: '24px',
        border: '1px solid rgba(255,255,255,0.08)',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        display: 'flex',
        flexDirection: 'column',
        gap: 0,
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'rgba(65,105,225,0.5)'
        e.currentTarget.style.boxShadow = '0 8px 40px rgba(65,105,225,0.15)'
        e.currentTarget.style.transform = 'translateY(-2px)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
        e.currentTarget.style.boxShadow = 'none'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
    >
      {/* Subtle gradient top accent */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: 'linear-gradient(90deg, #4169E1, #22C55E, #4169E1)',
        opacity: 0.6,
      }} />

      {/* Delete button — top right */}
      <button
        onClick={e => { e.stopPropagation(); onDelete() }}
        title="Delete plan"
        style={{
          position: 'absolute', top: 14, right: 14,
          width: 30, height: 30, borderRadius: 8,
          border: '1px solid rgba(239,68,68,0.2)',
          backgroundColor: 'rgba(239,68,68,0.08)',
          color: 'rgba(239,68,68,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', fontSize: 13, transition: 'all 0.15s ease',
          outline: 'none',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.2)'
          e.currentTarget.style.borderColor = 'rgba(239,68,68,0.5)'
          e.currentTarget.style.color = '#EF4444'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.08)'
          e.currentTarget.style.borderColor = 'rgba(239,68,68,0.2)'
          e.currentTarget.style.color = 'rgba(239,68,68,0.6)'
        }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <path d="M10 11v6M14 11v6" />
          <path d="M9 6V4h6v2" />
        </svg>
      </button>

      {/* Country flags row */}
      {countries.length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
          {countries.slice(0, 4).map((country, i) => (
            <span
              key={i}
              style={{
                fontSize: 24, lineHeight: 1,
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
                color: 'white',
              }}
              title={country}
            >
              {FLAGS[country] || '🌍'}
            </span>
          ))}
        </div>
      )}

      {/* "Personalised Study Abroad Roadmap" tag */}
      <p style={{
        fontFamily: 'Inter, sans-serif',
        fontSize: 10, fontWeight: 700,
        color: '#4169E1',
        textTransform: 'uppercase',
        letterSpacing: '1.5px',
        marginBottom: 6,
      }}>Personalised Study Abroad Roadmap</p>

      {/* Student name */}
      <h3
        onClick={onClick}
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 19, fontWeight: 800, color: '#ffffff',
          marginBottom: 12, cursor: 'pointer',
        }}
      >
        {plan.student_name || 'Unknown Student'}
      </h3>

      {/* Country pills */}
      {countries.length > 0 && (
        <div style={{ marginBottom: 18, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {countries.map((country, i) => {
            const col = COUNTRY_COLORS[i % COUNTRY_COLORS.length]
            return (
              <span
                key={i}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  padding: '4px 10px', borderRadius: 100,
                  fontSize: 12, fontFamily: 'Inter, sans-serif', fontWeight: 600,
                  backgroundColor: col.glow,
                  border: `1px solid ${col.border}`,
                  color: '#fff',
                }}
              >
                {FLAGS[country] || '🌍'} {country}
              </span>
            )
          })}
        </div>
      )}

      {/* Date */}
      <p style={{
        fontFamily: 'Inter, sans-serif', fontSize: 12,
        color: 'rgba(255,255,255,0.35)', marginBottom: 18, marginTop: 'auto',
        display: 'flex', alignItems: 'center', gap: 5,
      }}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.5 }}>
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        {formatDate(plan.created_at)}
      </p>

      {/* View plan button */}
      <button
        onClick={onClick}
        style={{
          width: '100%', padding: '11px 0', borderRadius: 12,
          border: '1.5px solid rgba(65,105,225,0.5)',
          backgroundColor: 'rgba(65,105,225,0.1)',
          color: '#60A5FA',
          fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600,
          cursor: 'pointer', display: 'flex', alignItems: 'center',
          justifyContent: 'center', gap: 6,
          transition: 'all 0.18s ease', outline: 'none',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.backgroundColor = '#4169E1'
          e.currentTarget.style.borderColor = '#4169E1'
          e.currentTarget.style.color = 'white'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.backgroundColor = 'rgba(65,105,225,0.1)'
          e.currentTarget.style.borderColor = 'rgba(65,105,225,0.5)'
          e.currentTarget.style.color = '#60A5FA'
        }}
      >
        View Plan
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      </button>
    </div>
  )
}

function EmptyState({ onGenerate }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '80px 24px', textAlign: 'center',
    }}>
      <div style={{
        width: 100, height: 100, borderRadius: '50%',
        backgroundColor: 'rgba(65,105,225,0.1)',
        border: '1px solid rgba(65,105,225,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 48, marginBottom: 28,
      }}>🎓</div>
      <h2 style={{
        fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 22,
        fontWeight: 700, color: '#ffffff', marginBottom: 10,
      }}>No plans generated yet</h2>
      <p style={{
        fontFamily: 'Inter, sans-serif', fontSize: 15,
        color: 'rgba(255,255,255,0.5)', maxWidth: 420, lineHeight: 1.7, marginBottom: 32,
      }}>
        Start by entering a student's profile to generate their personalised
        study abroad roadmap — powered by LeapScholar AI.
      </p>
      <button
        onClick={onGenerate}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '14px 32px', borderRadius: 12, border: 'none',
          background: 'linear-gradient(135deg, #4169E1 0%, #6366F1 100%)',
          color: 'white', fontFamily: 'Inter, sans-serif',
          fontSize: 15, fontWeight: 600, cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(65,105,225,0.35)',
          transition: 'all 0.2s ease', outline: 'none',
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 28px rgba(65,105,225,0.5)' }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(65,105,225,0.35)' }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        Generate First Plan
      </button>
    </div>
  )
}

function LoadingGrid() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
      {[1, 2, 3].map(i => (
        <div key={i} style={{
          backgroundColor: '#0F1629', borderRadius: 20, padding: '24px',
          border: '1px solid rgba(255,255,255,0.06)', height: 240,
          animation: 'pulse 1.5s ease-in-out infinite',
        }}>
          <div style={{ width: 60, height: 20, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 8, marginBottom: 12 }} />
          <div style={{ width: '60%', height: 20, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 8, marginBottom: 12 }} />
          <div style={{ width: '80%', height: 14, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 8, marginBottom: 8 }} />
          <div style={{ width: '40%', height: 14, backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 8 }} />
        </div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)  // { plan_id, student_name }
  const [deleting, setDeleting] = useState(false)

  useEffect(() => { loadPlans() }, [])

  async function loadPlans() {
    try {
      setLoading(true); setError(null)
      const data = await listPlans()
      setPlans(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Failed to load plans. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deletePlan(deleteTarget.plan_id)
      setPlans(prev => prev.filter(p => p.plan_id !== deleteTarget.plan_id))
      setDeleteTarget(null)
    } catch (err) {
      alert('Could not delete plan: ' + err.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px' }}>

      {/* Delete confirm modal */}
      {deleteTarget && (
        <DeleteConfirmModal
          planName={deleteTarget.student_name}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}

      {/* Page header */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 16, marginBottom: 36,
      }}>
        <div>
          {/* LeapScholar branding row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <img
              src="/leap-logo.png"
              alt="LeapScholar"
              style={{ width: 32, height: 32, objectFit: 'contain' }}
              onError={e => { e.target.style.display = 'none' }}
            />
            <span style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 13, fontWeight: 700,
              color: 'rgba(255,255,255,0.4)',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
            }}>LeapScholar</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <h1 style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 30, fontWeight: 800, color: '#ffffff',
            }}>Counsellor Dashboard</h1>
            {!loading && plans.length > 0 && (
              <span style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                minWidth: 28, height: 28, borderRadius: 100,
                backgroundColor: 'rgba(65,105,225,0.2)',
                border: '1px solid rgba(65,105,225,0.4)',
                color: '#60A5FA',
                fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 700, padding: '0 8px',
              }}>{plans.length}</span>
            )}
          </div>
          <p style={{
            fontFamily: 'Inter, sans-serif', fontSize: 14,
            color: 'rgba(255,255,255,0.45)', margin: 0,
          }}>
            Each plan is a personalised study abroad roadmap crafted for a student.
          </p>
        </div>

        <button
          onClick={() => navigate('/new')}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '12px 24px', borderRadius: 12, border: 'none',
            background: 'linear-gradient(135deg, #4169E1 0%, #6366F1 100%)',
            color: 'white', fontFamily: 'Inter, sans-serif',
            fontSize: 14, fontWeight: 600, cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(65,105,225,0.3)',
            transition: 'all 0.2s ease', outline: 'none', whiteSpace: 'nowrap',
          }}
          onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 24px rgba(65,105,225,0.5)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
          onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(65,105,225,0.3)'; e.currentTarget.style.transform = 'translateY(0)' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Generate New Plan
        </button>
      </div>

      {/* Error state */}
      {error && (
        <div style={{
          backgroundColor: 'rgba(239,68,68,0.08)', border: '1.5px solid rgba(239,68,68,0.3)',
          borderRadius: 12, padding: '16px 20px', marginBottom: 24,
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <span style={{ fontSize: 18 }}>⚠️</span>
          <div>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600, color: '#F87171', marginBottom: 2 }}>
              Could not load plans
            </p>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>{error}</p>
          </div>
          <button
            onClick={loadPlans}
            style={{
              marginLeft: 'auto', padding: '6px 14px', borderRadius: 8,
              border: '1.5px solid rgba(239,68,68,0.3)', backgroundColor: 'transparent',
              color: '#F87171', fontFamily: 'Inter, sans-serif', fontSize: 12, fontWeight: 600, cursor: 'pointer', outline: 'none',
            }}
          >Retry</button>
        </div>
      )}

      {/* Content */}
      {loading ? <LoadingGrid /> : plans.length === 0 ? (
        <EmptyState onGenerate={() => navigate('/new')} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
          {plans.map((plan) => (
            <PlanCard
              key={plan.plan_id}
              plan={plan}
              onClick={() => navigate(`/plans/${plan.plan_id}`)}
              onDelete={() => setDeleteTarget({ plan_id: plan.plan_id, student_name: plan.student_name || 'this student' })}
            />
          ))}
        </div>
      )}
    </div>
  )
}
