import React from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function Header() {
  const navigate = useNavigate()

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 border-b"
      style={{ backgroundColor: '#080D17', borderColor: 'rgba(255,255,255,0.08)', boxShadow: '0 2px 20px rgba(0,0,0,0.5)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">

          {/* Left: Logo + Brand */}
          <Link
            to="/"
            className="flex items-center gap-3 no-underline group"
            style={{ textDecoration: 'none' }}
          >
            <div
              className="flex-shrink-0 transition-transform duration-200 group-hover:scale-105"
              style={{
                background: 'rgba(65,105,225,0.12)',
                border: '1px solid rgba(65,105,225,0.25)',
                borderRadius: 12,
                padding: 6,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <img
                src="/leap-logo.png"
                alt="LeapScholar"
                style={{ width: 32, height: 32, objectFit: 'contain' }}
                onError={e => { e.target.style.display = 'none' }}
              />
            </div>
            <div>
              <span
                style={{
                  display: 'block',
                  color: '#ffffff',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontWeight: 800,
                  fontSize: 20,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.1,
                }}
              >
                Leap<span style={{ color: '#4169E1' }}>Scholar</span>
              </span>
              <span style={{
                display: 'block',
                color: 'rgba(255,255,255,0.35)',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 500,
                fontSize: 10,
                letterSpacing: '1.5px',
                textTransform: 'uppercase',
                lineHeight: 1,
              }}>Study Abroad AI</span>
            </div>
          </Link>

          {/* Right: Actions */}
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium transition-colors duration-200"
              style={{ color: 'rgba(255,255,255,0.5)', fontFamily: 'Inter, sans-serif', textDecoration: 'none' }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
            >
              My Plans
            </Link>

            <button
              onClick={() => navigate('/new')}
              className="inline-flex items-center gap-2 font-semibold text-sm transition-all duration-200"
              style={{
                background: 'linear-gradient(135deg, #4169E1, #6366F1)',
                color: 'white',
                borderRadius: '12px',
                padding: '10px 20px',
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 600,
                boxShadow: '0 2px 12px rgba(65,105,225,0.35)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(65,105,225,0.5)'
                e.currentTarget.style.transform = 'translateY(-1px)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.boxShadow = '0 2px 12px rgba(65,105,225,0.35)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>New Plan</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  )
}
