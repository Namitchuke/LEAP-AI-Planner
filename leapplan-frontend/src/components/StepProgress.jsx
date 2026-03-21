import React from 'react'
import {
  User,
  GraduationCap,
  Briefcase,
  Target,
  Wallet2,
  Calendar,
  Check,
} from 'lucide-react'

const STEPS = [
  { label: 'Student Info', icon: User },
  { label: 'Academic', icon: GraduationCap },
  { label: 'Work Exp', icon: Briefcase },
  { label: 'Goals', icon: Target },
  { label: 'Budget', icon: Wallet2 },
  { label: 'Intake & Test', icon: Calendar },
]

export default function StepProgress({ currentStep }) {
  const total = STEPS.length

  return (
    <>
      {/* Mobile: simple text indicator */}
      <div className="sm:hidden flex items-center justify-center mb-6">
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold"
          style={{
            backgroundColor: '#EDEDFF',
            color: '#5452E4',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          <span style={{ color: '#5452E4' }}>
            Step {currentStep + 1} of {total}
          </span>
          <span style={{ color: '#6B7280', fontWeight: 400 }}>
            — {STEPS[currentStep].label}
          </span>
        </div>
      </div>

      {/* Desktop: full step progress */}
      <div className="hidden sm:flex items-center justify-center mb-8 px-4">
        <div className="flex items-center w-full max-w-3xl">
          {STEPS.map((step, index) => {
            const Icon = step.icon
            const isDone = index < currentStep
            const isActive = index === currentStep
            const isFuture = index > currentStep

            return (
              <React.Fragment key={index}>
                {/* Step item */}
                <div className="flex flex-col items-center flex-shrink-0" style={{ minWidth: 60 }}>
                  {/* Circle */}
                  <div
                    className="flex items-center justify-center transition-all duration-300"
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      backgroundColor: isDone
                        ? '#10B981'
                        : isActive
                        ? '#5452E4'
                        : 'white',
                      border: isFuture
                        ? '2px solid #E5E7EB'
                        : isDone
                        ? '2px solid #10B981'
                        : '2px solid #5452E4',
                      boxShadow: isActive
                        ? '0 0 0 4px rgba(84,82,228,0.15)'
                        : 'none',
                    }}
                  >
                    {isDone ? (
                      <Check size={18} color="white" strokeWidth={2.5} />
                    ) : (
                      <Icon
                        size={16}
                        color={isActive ? 'white' : '#9CA3AF'}
                        strokeWidth={isActive ? 2.5 : 2}
                      />
                    )}
                  </div>

                  {/* Label */}
                  <span
                    className="mt-1.5 text-center leading-tight"
                    style={{
                      fontSize: 10,
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: isActive ? 600 : 400,
                      color: isDone
                        ? '#10B981'
                        : isActive
                        ? '#5452E4'
                        : '#9CA3AF',
                      maxWidth: 64,
                    }}
                  >
                    {step.label}
                  </span>
                </div>

                {/* Connector line (not after last step) */}
                {index < STEPS.length - 1 && (
                  <div
                    className="flex-1 h-0.5 mx-1 transition-all duration-300"
                    style={{
                      backgroundColor: index < currentStep ? '#10B981' : '#E5E7EB',
                    }}
                  />
                )}
              </React.Fragment>
            )
          })}
        </div>
      </div>
    </>
  )
}
