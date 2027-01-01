import jwt from 'jsonwebtoken'
import request from 'supertest'
import { createApp } from '../../../app.js'
import { User } from '../user.model.js'

const app = createApp()
const user = { name: 'Rahul', email: 'rahul@example.com', password: 'secret123' }

function signup() {
  return request(app).post('/api/v1/auth/signup').send(user)
}

function getMe(authorization) {
  const me = request(app).get('/api/v1/auth/me')
  return authorization ? me.set('Authorization', authorization) : me
}

test('returns the logged-in user', async () => {
  const { body } = await signup()
  const response = await getMe(`Bearer ${body.accessToken}`)

  expect(response.status).toBe(200)
  expect(response.body).toEqual({ user: body.user })
})

test('rejects a missing, expired or fake token', async () => {
  const { body } = await signup()
  const sign = (secret, expiresIn) => jwt.sign({}, secret, { subject: body.user.id, expiresIn })
  const unsigned = jwt.sign({ sub: body.user.id }, '', { algorithm: 'none' })

  const headers = [
    undefined,
    body.accessToken, // no "Bearer"
    'Bearer not-a-token',
    `Bearer ${sign(process.env.JWT_SECRET, '-1s')}`,
    `Bearer ${sign('another-secret-another-secret-123', '15m')}`,
    `Bearer ${unsigned}`,
  ]

  for (const header of headers) {
    const response = await getMe(header)
    expect(response.status).toBe(401)
    expect(response.body.error.code).toBe('UNAUTHENTICATED')
  }
})

test('rejects a valid token when the user no longer exists', async () => {
  const { body } = await signup()
  await User.deleteMany()

  expect((await getMe(`Bearer ${body.accessToken}`)).status).toBe(401)
})
