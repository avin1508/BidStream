import bcrypt from 'bcrypt'
import request from 'supertest'
import { createApp } from '../../../app.js'
import { User } from '../user.model.js'

const app = createApp()
const validBody = { name: 'Rahul', email: 'rahul@example.com', password: 'secret123' }

function signup(body) {
  return request(app).post('/api/v1/auth/signup').send(body)
}

test('creates a user and never returns the password hash', async () => {
  const response = await signup({ ...validBody, email: ' Rahul@Example.com ' })

  expect(response.status).toBe(201)
  expect(response.body.user).toEqual({
    id: expect.any(String),
    name: 'Rahul',
    email: 'rahul@example.com',
    role: 'user',
    avatarUrl: null,
  })
})

test('saves a hash, not the password', async () => {
  await signup(validBody)
  const user = await User.findOne({ email: validBody.email })

  expect(user.passwordHash).not.toContain(validBody.password)
  expect(await bcrypt.compare(validBody.password, user.passwordHash)).toBe(true)
})

test('names every field that is not valid, and saves nothing', async () => {
  const response = await signup({ name: '', email: 'x', password: '123' })

  expect(response.status).toBe(400)
  expect(response.body.error.code).toBe('VALIDATION_FAILED')
  const fields = response.body.error.details.fields.map(({ field }) => field)
  expect(fields).toEqual(['name', 'email', 'password'])
  expect(await User.countDocuments()).toBe(0)
})

test('nobody can sign up as an admin', async () => {
  await signup({ ...validBody, role: 'admin' })
  const user = await User.findOne({ email: validBody.email })

  expect(user.role).toBe('user')
})

test('five signups with one email at the same time create one user', async () => {
  const responses = await Promise.all([1, 2, 3, 4, 5].map(() => signup(validBody)))
  const statuses = responses.map(({ status }) => status).sort()

  expect(statuses).toEqual([201, 409, 409, 409, 409])
  expect(responses.find(({ status }) => status === 409).body.error.code).toBe('EMAIL_TAKEN')
  expect(await User.countDocuments()).toBe(1)
})
