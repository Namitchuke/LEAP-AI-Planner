import React, { useState, useEffect } from 'react'

const LOADING_STEPS = [
  'Analysing student profile',
  'Selecting best-fit countries',
  'Fetching live job market data',
  'Crafting your personalised roadmap',
]

export default function LoadingPlan() {
  const [completedSteps, setCompletedSteps] = useState([])

  useEffect(() => {
    // Fill in each step sequentially, 1 per 4 seconds
    const timers = LOADING_STEPS.map((_, index) => {
      return setTimeout(() => {
        setCompletedSteps(prev => [...prev, index])
      }, index * 4000 + 1500)
    })

    return () => timers.forEach(clearTimeout)
  }, [])

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: '#F5F6FF' }}
    >
      <div className="flex flex-col items-center text-center max-w-md w-full">
        {/* Animated spinner ring */}
        <div className="relative mb-8" style={{ width: 96, height: 96 }}>
          {/* Outer glow ring */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background: 'rgba(84,82,228,0.08)',
            }}
          />
          {/* Spinning ring */}
          <svg
            className="spinner"
            width="96"
            height="96"
            viewBox="0 0 96 96"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="48"
              cy="48"
              r="42"
              stroke="#EDEDFF"
              strokeWidth="6"
            />
            <path
              d="M48 6 A42 42 0 0 1 90 48"
              stroke="url(#spinnerGrad)"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="spinnerGrad" x1="48" y1="6" x2="90" y2="48" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#5452E4" />
                <stop offset="100%" stopColor="#807EFC" />
              </linearGradient>
            </defs>
          </svg>
          {/* Center icon */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 32,
            }}
          >
            🎓
          </div>
        </div>

        {/* Heading */}
        <h2
          className="font-bold mb-2"
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: 24,
            color: '#1C1B64',
          }}
        >
          Generating your personalised plan...
        </h2>

        {/* Progress dots */}
        <div className="flex items-center gap-2 mb-8">
          <div
            className="dot-bounce"
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#5452E4',
            }}
          />
          <div
            className="dot-bounce"
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#5452E4',
            }}
          />
          <div
            className="dot-bounce"
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#5452E4',
            }}
          />
        </div>

        {/* Steps card */}
        <div
          className="w-full text-left"
          style={{
            backgroundColor: 'white',
            borderRadius: 16,
            padding: '24px 28px',
            boxShadow: '0 4px 24px rgba(84,82,228,0.08)',
            marginBottom: 24,
          }}
        >
          <p
            className="text-xs font-semibold mb-4 uppercase tracking-wider"
            style={{ color: '#6B7280', fontFamily: 'Inter, sans-serif' }}
          >
            What's happening
          </p>
          <div className="flex flex-col gap-3">
            {LOADING_STEPS.map((step, index) => {
              const isDone = completedSteps.includes(index)
              const isActive = !isDone && completedSteps.length === index

              return (
                <div key={index} className="flex items-center gap-3">
                  {/* Status indicator */}
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: isDone
                        ? '#10B981'
                        : isActive
                        ? '#EDEDFF'
                        : '#F3F4F6',
                      border: isActive ? '2px solid #5452E4' : '2px solid transparent',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    {isDone ? (
                      <svg
                        className="check-animate"
                        width="12"
                        height="12"
                        viewBox="0 0 12 12"
                        fill="none"
                      >
                        <path
                          d="M2 6L5 9L10 3"
                          stroke="white"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : isActive ? (
                      <div
                        className="spinner"
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          border: '2px solid #5452E4',
                          borderTopColor: 'transparent',
                        }}
                      />
                    ) : null}
                  </div>

                  {/* Label */}
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: 14,
                      fontWeight: isDone ? 500 : isActive ? 600 : 400,
                      color: isDone
                        ? '#10B981'
                        : isActive
                        ? '#5452E4'
                        : '#9CA3AF',
                      transition: 'color 0.3s ease',
                    }}
                  >
                    {step}
                  </span>

                  {isDone && (
                    <span
                      className="ml-auto text-xs font-medium check-animate"
                      style={{ color: '#10B981', fontFamily: 'Inter, sans-serif' }}
                    >
                      Done
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Timing note */}
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 13,
            color: '#6B7280',
          }}
        >
          This usually takes{' '}
          <span style={{ fontWeight: 600, color: '#5452E4' }}>15–30 seconds</span>
          . Please don't close this tab.
        </p>
      </div>
    </div>
  )
}
