// Fields checked on each step of the 3-step join form.
export const STEP_FIELDS = [
  ['name', 'rollNumber', 'department', 'semester', 'whatsapp', 'email'],
  ['group'],
  ['agreed'],
]

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateRegistration(form) {
  const errors = {}
  const text = (key) => String(form[key] ?? '').trim()

  if (!text('name')) errors.name = 'Please enter your full name.'
  if (!text('rollNumber')) errors.rollNumber = 'Please enter your registration ID.'
  if (!text('department')) errors.department = 'Please enter your department.'
  if (!form.semester) errors.semester = 'Please select your semester.'

  const phone = text('whatsapp').replace(/[\s-]/g, '')
  if (phone && !/^\+?\d{10,13}$/.test(phone)) {
    errors.whatsapp = 'Use a number like 03XX XXXXXXX.'
  }

  if (!text('email')) errors.email = 'Please enter your email address.'
  else if (!EMAIL.test(text('email'))) errors.email = 'That email address looks invalid.'

  if (!form.group) errors.group = 'Please choose the team you want to join.'
  if (!form.agreed) errors.agreed = 'Please agree to the code of conduct first.'
  return errors
}

/** Errors for one step only (0, 1 or 2). */
export function validateStep(form, step) {
  const all = validateRegistration(form)
  return Object.fromEntries(
    Object.entries(all).filter(([key]) => STEP_FIELDS[step].includes(key)),
  )
}
