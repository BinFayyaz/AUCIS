import { useEffect, useId, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { postJson } from '../lib/api.js'
import { robotSay } from '../lib/robotEvents.js'
import { validateStep, validateRegistration } from '../lib/registration.js'
import { codeOfConduct, departments, groups, interests, site } from '../data/site.js'
import { saveForm, loadForm, clearForm, setApplied, hasApplied } from '../lib/secureStorage.js'

const semesters = Array.from({ length: 8 }, (_, i) => `Semester ${i + 1}`)
const STEPS = ['About you', 'Your team', 'Your story']

const initialForm = {
  name: '',
  rollNumber: '',
  department: '',
  semester: '',
  whatsapp: '',
  email: '',
  group: '',
  interests: [],
  motivation: '',
  agreed: false,
}

function Field({ id, label, error, hint, children }) {
  return (
    <div className="min-w-0">
      <label className="label" htmlFor={id}>
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-[0.78rem] text-muted">{hint}</p>
      )}
    </div>
  )
}

/**
 * The 3-step application form. `preset` = { group, key } lets the team cards
 * pre-select a group; a new key re-applies it.
 */
export default function JoinForm({ preset }) {
  const uid = useId()
  const id = (name) => `${uid}-${name}`
  const [form, setForm] = useState(() => ({ ...initialForm, ...(loadForm() || {}) }))
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent
  const [serverError, setServerError] = useState('')
  const [alreadyApplied] = useState(() => hasApplied())
  const formRef = useRef(null)
  const firstRender = useRef(true)

  // Keep a draft so a refresh does not lose what was typed.
  useEffect(() => {
    if (status !== 'sent' && !alreadyApplied) saveForm(form)
  }, [form, status, alreadyApplied])

  useEffect(() => {
    if (!preset?.group) return
    setForm((prev) => ({ ...prev, group: preset.group }))
    setErrors((prev) => {
      const { group, ...rest } = prev
      return rest
    })
  }, [preset])

  // Move focus to the first field of a new step (not on first load).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    formRef.current?.querySelector('input, select, textarea, button[role="radio"]')?.focus({ preventScroll: true })
    formRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [step])

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
    setServerError('')
  }

  const toggleInterest = (item) =>
    update(
      'interests',
      form.interests.includes(item) ? form.interests.filter((x) => x !== item) : [...form.interests, item],
    )

  const showErrors = (found) => {
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) formRef.current?.querySelector(`[data-field="${first}"]`)?.focus()
  }

  const next = (event) => {
    event.preventDefault()
    const found = validateStep(form, step)
    if (Object.keys(found).length) return showErrors(found)
    setErrors({})
    setStep((s) => Math.min(s + 1, STEPS.length - 1))
    robotSay(step === 0 ? 'Yes' : 'ThumbsUp', step === 0 ? 'Nice to meet you!' : 'Good pick. Almost done!')
  }

  const submit = async (event) => {
    event.preventDefault()
    if (status === 'sending') return
    const found = validateRegistration(form)
    if (Object.keys(found).length) {
      // Jump back to the first step that still has a problem.
      const badStep = [0, 1, 2].find((s) => Object.keys(validateStep(form, s)).length)
      setStep(badStep ?? 2)
      setErrors(found)
      return
    }
    setStatus('sending')
    setServerError('')
    try {
      const { agreed, ...application } = form
      await postJson('/api/applications', application)
      setApplied()
      clearForm()
      setStatus('sent')
      robotSay('Wave', 'Application received. Welcome aboard!')
    } catch (error) {
      setServerError(error.message)
      setStatus('idle')
    }
  }

  const invalid = (key) => ({
    'aria-invalid': errors[key] ? 'true' : undefined,
    'aria-describedby': errors[key] ? `${id(key)}-error` : undefined,
    'data-field': key,
  })

  if (status === 'sent' || alreadyApplied) {
    return (
      <div className="card p-6 sm:p-10" role="status">
        <span className="icon-chip h-12 w-12">
          <Icon name="check" size={22} />
        </span>
        <h3 className="mt-6 text-[1.6rem]">
          {status === 'sent' ? 'Application received.' : 'You have already applied.'}
        </h3>
        <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-body">
          Thank you for applying to AUCIS. The recruitment team will contact you soon. Join the
          WhatsApp community so you do not miss any updates.
        </p>
        <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-primary mt-7">
          <Icon name="whatsapp" size={17} />
          Join the WhatsApp group
        </a>
      </div>
    )
  }

  const isLast = step === STEPS.length - 1

  return (
    <form
      ref={formRef}
      onSubmit={isLast ? submit : next}
      noValidate
      className="card overflow-hidden"
      aria-labelledby={id('title')}
    >
      {/* Step indicator */}
      <ol className="flex items-center justify-between gap-2 border-b border-line px-5 py-4 sm:px-8">
        {STEPS.map((label, i) => (
          <li key={label} className="flex min-w-0 items-center gap-2" aria-current={i === step ? 'step' : undefined}>
            <span
              className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[0.72rem] font-bold ${
                i <= step ? 'bg-brand text-white' : 'bg-soft text-muted'
              }`}
            >
              {i < step ? <Icon name="check" size={13} strokeWidth={2.4} /> : i + 1}
            </span>
            <span
              className={`truncate text-[0.82rem] font-medium ${i === step ? 'text-ink' : 'text-muted'} ${
                i === step ? '' : 'hidden sm:inline'
              }`}
            >
              {label}
            </span>
          </li>
        ))}
      </ol>

      <div className="px-5 py-7 sm:px-8 sm:py-8">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">
          Step {String(step + 1).padStart(2, '0')} / 03
        </p>

        {step === 0 && (
          <>
            <h3 id={id('title')} className="mt-2 text-[1.5rem]">Let’s start with the basics.</h3>
            <p className="mt-1.5 text-[0.92rem] text-body">Use your university details so we can reach you.</p>

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <Field id={id('name')} label="Full name" error={errors.name}>
                <input id={id('name')} className="field" autoComplete="name" placeholder="Your full name"
                  value={form.name} onChange={(e) => update('name', e.target.value)} {...invalid('name')} />
              </Field>
              <Field id={id('rollNumber')} label="Registration ID" error={errors.rollNumber}>
                <input id={id('rollNumber')} className="field" inputMode="numeric" placeholder="26*****"
                  value={form.rollNumber} onChange={(e) => update('rollNumber', e.target.value)} {...invalid('rollNumber')} />
              </Field>
              <Field id={id('department')} label="Department" error={errors.department}>
                <input id={id('department')} className="field" list={id('departments')} placeholder="e.g. Computer Science"
                  value={form.department} onChange={(e) => update('department', e.target.value)} {...invalid('department')} />
                <datalist id={id('departments')}>
                  {departments.map((d) => <option key={d} value={d} />)}
                </datalist>
              </Field>
              <Field id={id('semester')} label="Semester" error={errors.semester}>
                <select id={id('semester')} className="field" value={form.semester}
                  onChange={(e) => update('semester', e.target.value)} {...invalid('semester')}>
                  <option value="">Select semester</option>
                  {semesters.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
              <Field id={id('whatsapp')} label="WhatsApp number" error={errors.whatsapp} hint="Optional, for team updates.">
                <input id={id('whatsapp')} className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="03XX XXXXXXX"
                  value={form.whatsapp} onChange={(e) => update('whatsapp', e.target.value)} {...invalid('whatsapp')} />
              </Field>
              <Field id={id('email')} label="University email" error={errors.email}>
                <input id={id('email')} className="field" type="email" inputMode="email" autoComplete="email" placeholder="Your student email address"
                  value={form.email} onChange={(e) => update('email', e.target.value)} {...invalid('email')} />
              </Field>
            </div>
            <p className="mt-5 text-[0.8rem] text-muted">Open to students from all departments at AU AAC, Kamra.</p>
          </>
        )}

        {step === 1 && (
          <>
            <h3 id={id('title')} className="mt-2 text-[1.5rem]">Where do you want to contribute?</h3>
            <p className="mt-1.5 text-[0.92rem] text-body">Pick one team. Not sure yet? Choose General.</p>

            <div className="mt-7" role="radiogroup" aria-label="Team" aria-describedby={errors.group ? `${id('group')}-error` : undefined}>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {groups.map((g, i) => (
                  <button
                    key={g}
                    type="button"
                    role="radio"
                    aria-checked={form.group === g}
                    data-field={i === 0 ? 'group' : undefined}
                    onClick={() => update('group', g)}
                    className="choice"
                  >
                    <span
                      className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                        form.group === g ? 'border-brand' : 'border-line'
                      }`}
                    >
                      {form.group === g && <span className="h-2 w-2 rounded-full bg-brand" />}
                    </span>
                    {g}
                  </button>
                ))}
              </div>
              {errors.group && <p id={`${id('group')}-error`} className="field-error" role="alert">{errors.group}</p>}
            </div>

            <fieldset className="mt-8">
              <legend className="label">Areas of interest <span className="font-normal text-muted">(optional)</span></legend>
              <div className="flex flex-wrap gap-2">
                {interests.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={form.interests.includes(item)}
                    onClick={() => toggleInterest(item)}
                    className="choice w-auto rounded-full px-4 text-[0.85rem]"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </fieldset>
          </>
        )}

        {step === 2 && (
          <>
            <h3 id={id('title')} className="mt-2 text-[1.5rem]">Tell us a little more.</h3>
            <p className="mt-1.5 text-[0.92rem] text-body">A few honest lines are enough.</p>

            <div className="mt-7">
              <Field id={id('motivation')} label="Why do you want to join AUCIS?" hint="Optional.">
                <textarea id={id('motivation')} className="field min-h-[8rem] resize-y" placeholder="What do you hope to learn or build?"
                  value={form.motivation} onChange={(e) => update('motivation', e.target.value)} />
              </Field>
            </div>

            <details className="card-soft mt-6 p-4">
              <summary className="cursor-pointer text-[0.9rem] font-semibold text-ink">Read the code of conduct</summary>
              <ol className="mt-3 space-y-2 text-[0.88rem] leading-relaxed text-body">
                {codeOfConduct.map((rule, i) => (
                  <li key={rule} className="flex gap-3">
                    <span className="font-semibold text-brand">{i + 1}.</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            </details>

            <div className="mt-5">
              <label className="flex cursor-pointer items-start gap-3 text-[0.92rem] text-ink">
                <input type="checkbox" checked={form.agreed} onChange={(e) => update('agreed', e.target.checked)}
                  className="mt-1 h-[1.1rem] w-[1.1rem] shrink-0 accent-[rgb(var(--c-brand))]" {...invalid('agreed')} />
                I have read and agree to the AUCIS code of conduct.
              </label>
              {errors.agreed && <p id={`${id('agreed')}-error`} className="field-error" role="alert">{errors.agreed}</p>}
            </div>

            {serverError && (
              <p className="mt-5 rounded-md border border-[#d64545]/40 bg-[#d64545]/10 px-4 py-3 text-[0.9rem] text-ink" role="alert">
                {serverError}
              </p>
            )}
          </>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          <span className="font-mono text-[0.78rem] text-muted">{String(step + 1).padStart(2, '0')} / 03</span>
          <div className="flex flex-wrap gap-2">
            {step > 0 && (
              <button type="button" onClick={() => { setErrors({}); setStep((s) => s - 1) }} className="btn-outline">
                <Icon name="arrowLeft" size={16} />
                Back
              </button>
            )}
            <button type="submit" disabled={status === 'sending'} className="btn-primary">
              {isLast ? (status === 'sending' ? 'Sending…' : 'Submit application') : 'Continue'}
              {status !== 'sending' && <Icon name="arrowRight" size={16} />}
            </button>
          </div>
        </div>
      </div>

      <p className="border-t border-line bg-soft px-5 py-3.5 text-center text-[0.78rem] text-muted sm:px-8">
        Your application is shared only with the society’s authorized recruitment team.
      </p>
    </form>
  )
}
