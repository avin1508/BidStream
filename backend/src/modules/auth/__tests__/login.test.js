import request from 'supertest'
import { createApp } from '../../../app.js'

const app = createApp()
const user = { name: 'Rahul', email: 'rahul@example.com', password: 'secret123' }

function post(path, body) {
  return request(app).post(`/api/v1/auth/${path}`).send(body)
}

// The database is emptied after every test, so each one needs the user again.
beforeEach(() => post('signup', user))

test('logs in with the right password', async () => {
  const response = await post('login', { email: user.email, password: user.password })

  expect(response.status).toBe(200)
  expect(response.body.user.email).toBe(user.email)
  expect(response.body.accessToken).toEqual(expect.any(String))
})

test('rejects a wrong password', async () => {
  const response = await post('login', { email: user.email, password: 'wrong-password' })

  expect(response.status).toBe(401)
  expect(response.body.error.code).toBe('INVALID_CREDENTIALS')
  expect(response.body.accessToken).toBeUndefined()
})

test('an unknown email gets the same answer as a wrong password', async () => {
  const wrongPassword = await post('login', { email: user.email, password: 'wrong-password' })
  const unknownEmail = await post('login', { email: 'nobody@example.com', password: user.password })

  expect(unknownEmail.status).toBe(401)
  expect(unknownEmail.body.error.code).toBe(wrongPassword.body.error.code)
  expect(unknownEmail.body.error.message).toBe(wrongPassword.body.error.message)
})
