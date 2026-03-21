import React from 'react'
import SelectField from '../ui/SelectField.jsx'
import RadioGroup from '../ui/RadioGroup.jsx'
import CheckboxGroup from '../ui/CheckboxGroup.jsx'

const EXP_TYPES = ['Full-time Job', 'Internship Only', 'Fresher']

const TOTAL_EXP_OPTIONS = [
  'Less than 1 year',
  '1-2 years',
  '2-3 years',
  '3-5 years',
  '5+ years',
]

const ROLE_CATEGORIES = [
  'Engineering/Tech',
  'Product Management',
  'Marketing/Growth',
  'Finance/Accounting',
  'Operations',
  'Consulting',
  'Research/Academia',
  'Healthcare',
  'Sales/BD',
  'Other',
]

const EXP_NATURE_OPTIONS = [
  'Core Technical',
  'Client-facing',
  'Leadership',
  'Cross-functional',
  'Research-based',
  'Other',
]

export default function Step3WorkExp({ data, onChange, errors = {} }) {
  const handleChange = (e) => {
    onChange(e.target.name, e.target.value)
  }

  const isFresher = data.exp_type === 'Fresher'
  const isFullTime = data.exp_type === 'Full-time Job'
  const isInternship = data.exp_type === 'Internship Only'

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
          Work Experience 💼
        </h2>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            color: '#6B7280',
            lineHeight: 1.6,
          }}
        >
          Understanding their professional journey helps recommend the right programmes.
        </p>
      </div>

      <RadioGroup
        label="Employment Status"
        name="exp_type"
        value={data.exp_type}
        onChange={handleChange}
        options={EXP_TYPES}
        required
        error={errors.exp_type}
      />

      {/* Fresher — info card only */}
      {isFresher && (
        <div className="bg-[#F5F6FF] border border-[#EDEDFF] rounded-xl p-4 text-sm text-[#6B7280]">
          💡 No further experience details needed for freshers. The plan will be tailored accordingly.
        </div>
      )}

      {/* Full-time Job fields */}
      {isFullTime && (
        <>
          <SelectField
            label="Total Work Experience"
            name="total_exp"
            value={data.total_exp}
            onChange={handleChange}
            options={TOTAL_EXP_OPTIONS}
            required
            placeholder="Select experience"
            error={errors.total_exp}
          />

          <SelectField
            label="Role / Domain"
            name="role_cat"
            value={data.role_cat}
            onChange={handleChange}
            options={ROLE_CATEGORIES}
            placeholder="Select domain"
            error={errors.role_cat}
          />

          {data.role_cat === 'Other' && (
            <div className="mt-3 animate-fadeIn">
              <label className="block text-xs font-semibold text-[#5452E4] mb-1">Please specify</label>
              <textarea
                rows={2}
                value={data.role_cat_other || ''}
                onChange={e => onChange('role_cat_other', e.target.value)}
                placeholder="Describe the specific role or domain..."
                className="w-full border border-[#E5E7EB] rounded-xl px-4 py-3 text-sm focus:border-[#5452E4] resize-none"
              />
            </div>
          )}

          <RadioGroup
            label="Have they switched their career field?"
            name="field_switch"
            value={data.field_switch}
            onChange={handleChange}
            options={['Yes', 'No']}
            error={errors.field_switch}
          />

          {data.field_switch === 'Yes' && (
            <div className="mt-3 animate-fadeIn">
              <label className="block text-xs font-semibold text-[#5452E4] mb-1">Please specify</label>
              <textarea
                rows={2}
                value={data.switch_reason || ''}
                onChange={e => onChange('switch_reason', e.target.value)}
                placeholder="e.g. Moved from engineering to finance after 2 years in a software role — wanted more strategic work..."
                className="w-full border border-[#E5E7EB] rounded-xl px-4 py-3 text-sm focus:border-[#5452E4] resize-none"
              />
            </div>
          )}

          <CheckboxGroup
            label="Nature of Work Experience"
            name="exp_nature"
            value={data.exp_nature}
            onChange={handleChange}
            options={EXP_NATURE_OPTIONS}
            hint="Select all that apply"
          />

          {data.exp_nature?.includes('Other') && (
            <div className="mt-3 animate-fadeIn">
              <label className="block text-xs font-semibold text-[#5452E4] mb-1">Please specify</label>
              <textarea
                rows={2}
                value={data.exp_nature_other || ''}
                onChange={e => onChange('exp_nature_other', e.target.value)}
                placeholder="Describe the nature of their work experience..."
                className="w-full border border-[#E5E7EB] rounded-xl px-4 py-3 text-sm focus:border-[#5452E4] resize-none"
              />
            </div>
          )}
        </>
      )}

      {/* Internship Only fields */}
      {isInternship && (
        <>
          <div className="mb-5">
            <label className="block text-sm font-semibold text-[#1C1B64] mb-1.5">
              Total Internship Duration <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="1"
                max="60"
                value={data.internship_months || ''}
                onChange={e => onChange('internship_months', e.target.value)}
                placeholder="e.g. 6"
                className="w-32 border border-[#E5E7EB] rounded-xl px-4 py-3 text-sm focus:border-[#5452E4]"
              />
              <span className="text-sm text-[#6B7280] font-medium">months</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">Enter total duration in months (e.g. 6 for a 6-month internship)</p>
          </div>

          <SelectField
            label="Role / Domain"
            name="role_cat"
            value={data.role_cat}
            onChange={handleChange}
            options={ROLE_CATEGORIES}
            placeholder="Select domain"
            error={errors.role_cat}
          />

          {data.role_cat === 'Other' && (
            <div className="mt-3 animate-fadeIn">
              <label className="block text-xs font-semibold text-[#5452E4] mb-1">Please specify</label>
              <textarea
                rows={2}
                value={data.role_cat_other || ''}
                onChange={e => onChange('role_cat_other', e.target.value)}
                placeholder="Describe the specific role or domain..."
                className="w-full border border-[#E5E7EB] rounded-xl px-4 py-3 text-sm focus:border-[#5452E4] resize-none"
              />
            </div>
          )}

          <CheckboxGroup
            label="Nature of Internship"
            name="exp_nature"
            value={data.exp_nature}
            onChange={handleChange}
            options={EXP_NATURE_OPTIONS}
            hint="Select all that apply"
          />

          {data.exp_nature?.includes('Other') && (
            <div className="mt-3 animate-fadeIn">
              <label className="block text-xs font-semibold text-[#5452E4] mb-1">Please specify</label>
              <textarea
                rows={2}
                value={data.exp_nature_other || ''}
                onChange={e => onChange('exp_nature_other', e.target.value)}
                placeholder="Describe the nature of their internship experience..."
                className="w-full border border-[#E5E7EB] rounded-xl px-4 py-3 text-sm focus:border-[#5452E4] resize-none"
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}
