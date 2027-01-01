import request from 'supertest'
import { createApp } from '../../../app.js'
import { RefreshToken } from '../refreshToken.model.js'
import { User } from '../user.model.js'

const app = createApp()
const user = { name: 'Rahul', email: 'rahul@example.com', password: 'secret123' }

function post(path, body) {
  return request(app).post(`/api/v1/auth/${path}`).send(body)
}

function refresh(token) {
  return post('refresh').set('Cookie', `refreshToken=${token}`)
}

function getToken(response) {
  return response.headers['set-cookie'][0].match(/^refreshToken=([^;]+)/)[1]
}

test('swaps the token for a new one in the same family', async () => {
  const first = getToken(await post('signup', user))
  const response = await refresh(first)

  expect(response.status).toBe(200)
  expect(response.body).toEqual({
    user: expect.objectContaining({ email: user.email }),
    accessToken: expect.any(String),
  })
  expect(getToken(response)).not.toBe(first)
  expect(await RefreshToken.distinct('familyId')).toHaveLength(1)
  expect((await refresh(getToken(response))).status).toBe(200)
})

test('a used token closes its family, but not the other device', async () => {
  const laptop = getToken(await post('signup', user))
  const phone = getToken(await post('login', user))
  const newLaptop = getToken(await refresh(laptop))

  const reused = await refresh(laptop)
  expect(reused.status).toBe(401)
  expect(reused.body.error.code).toBe('REFRESH_REUSED')

  expect((await refresh(newLaptop)).status).toBe(401)
  expect((await refresh(phone)).status).toBe(200)
})

test('rejects a missing, unknown or expired token', async () => {
  const token = getToken(await post('signup', user))
  await RefreshToken.updateOne({}, { expiresAt: new Date(Date.now() - 1000) })

  const responses = [await post('refresh'), await refresh('unknown'), await refresh(token)]
  for (const response of responses) {
    expect(response.status).toBe(401)
    expect(response.body.error.code).toBe('UNAUTHENTICATED')
  }
})

test('a banned user cannot refresh', async () => {
  const token = getToken(await post('signup', user))
  await User.updateOne({}, { status: 'banned' })

  expect((await refresh(token)).status).toBe(403)
})

test('five refreshes at the same time: one wins, and no token stays open', async () => {
  const token = getToken(await post('signup', user))
  const responses = await Promise.all([1, 2, 3, 4, 5].map(() => refresh(token)))
  const statuses = responses.map(({ status }) => status).sort()

  expect(statuses).toEqual([200, 401, 401, 401, 401])
  expect(await RefreshToken.countDocuments({ revokedAt: null })).toBe(0)
})
