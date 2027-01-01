import request from 'supertest'
import { createApp } from '../../../app.js'

const app = createApp()
const user = { name: 'Rahul', email: 'rahul@example.com', password: 'secret123' }

function post(path, body) {
  return request(app).post(`/api/v1/auth/${path}`).send(body)
}

function postWithToken(path, token) {
  return post(path).set('Cookie', `refreshToken=${token}`)
}

function getToken(response) {
  return response.headers['set-cookie'][0].match(/^refreshToken=([^;]+)/)[1]
}

test('clears the cookie and closes the session on the server', async () => {
  const token = getToken(await post('signup', user))
  const response = await postWithToken('logout', token)
  const [cookie] = response.headers['set-cookie']

  expect(response.status).toBe(204)
  expect(cookie).toMatch(/^refreshToken=;/)
  expect(cookie).toContain('Path=/api/v1/auth')
  expect(cookie).toContain('Expires=Thu, 01 Jan 1970')
  expect((await postWithToken('refresh', token)).status).toBe(401)
})

test('the other device stays logged in', async () => {
  const laptop = getToken(await post('signup', user))
  const phone = getToken(await post('login', user))
  await postWithToken('logout', laptop)

  expect((await postWithToken('refresh', phone)).status).toBe(200)
})

test('works without a token, or with an unknown one', async () => {
  expect((await post('logout')).status).toBe(204)
  expect((await postWithToken('logout', 'unknown')).status).toBe(204)
})
