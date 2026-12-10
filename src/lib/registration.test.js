import test from 'node:test'
import assert from 'node:assert/strict'
import { validateRegistration, validateStep } from './registration.js'

const valid = {
  name: 'Test Applicant',
  rollNumber: '260001',
  department: 'Computer Science',
  semester: 'Semester 1',
  whatsapp: '0300 1234567',
  email: 'test@example.test',
  group: 'Technical',
  interests: [],
  motivation: '',
  agreed: true,
}

test('an empty form reports every required field', () => {
  const empty = { name: '', rollNumber: '', department: '', semester: '', whatsapp: '', email: '', group: '', agreed: false }
  assert.deepEqual(Object.keys(validateRegistration(empty)).sort(), [
    'agreed', 'department', 'email', 'group', 'name', 'rollNumber', 'semester',
  ])
})

test('invalid email, bad phone and whitespace-only names are rejected', () => {
  assert.equal(validateRegistration({ ...valid, email: 'wrong' }).email, 'That email address looks invalid.')
  assert.ok(validateRegistration({ ...valid, name: '  ' }).name)
  assert.ok(validateRegistration({ ...valid, whatsapp: '12' }).whatsapp)
})

test('valid registration passes and WhatsApp stays optional', () => {
  assert.deepEqual(validateRegistration(valid), {})
  assert.deepEqual(validateRegistration({ ...valid, whatsapp: '' }), {})
})

test('each step only reports its own fields', () => {
  const form = { ...valid, name: '', group: '', agreed: false }
  assert.deepEqual(Object.keys(validateStep(form, 0)), ['name'])
  assert.deepEqual(Object.keys(validateStep(form, 1)), ['group'])
  assert.deepEqual(Object.keys(validateStep(form, 2)), ['agreed'])
})
