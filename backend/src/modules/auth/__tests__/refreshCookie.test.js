import request from 'supertest'
import { createApp } from '../../../app.js'
import { RefreshToken } from '../refreshToken.model.js'
import { hashToken } from '../token.js'

const app = createApp()
const user = { name: 'Rahul', email: 'rahul@example.com', password: 'secret123' }

function post(path, body) {
  return request(app).post(`/api/v1/auth/${path}`).send(body)
}

function getCookie(response) {
  return response.headers['set-cookie'][0]
}

function getToken(response) {
  return getCookie(response).match(/^refreshToken=([^;]+)/)[1]
}

test.each(['signup', 'login'])('%s sends the refresh token only in a safe cookie', async (path) => {
  if (path === 'login') await post('signup', user)
  const response = await post(path, user)
  const cookie = getCookie(response)

  expect(cookie).toContain('HttpOnly')
  expect(cookie).toContain('Secure')
  expect(cookie).toContain('SameSite=Strict')
  expect(cookie).toContain('Path=/api/v1/auth')
  expect(JSON.stringify(response.body)).not.toContain(getToken(response))
})

test('saves only the hash of the token, for 30 days', async () => {
  const token = getToken(await post('signup', user))
  const [saved] = await RefreshToken.find().lean()

  expect(saved.tokenHash).toBe(hashToken(token))
  expect(JSON.stringify(saved)).not.toContain(token)
  const days = (saved.expiresAt - Date.now()) / (24 * 60 * 60 * 1000)
  expect(days).toBeCloseTo(30, 1)
})

test('every login starts its own family, so two devices can stay logged in', async () => {
  await post('signup', user)
  await post('login', user)
  const families = await RefreshToken.distinct('familyId')

  expect(families).toHaveLength(2)
})
