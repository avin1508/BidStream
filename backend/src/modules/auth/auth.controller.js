import * as authService from './auth.service.js'

const COOKIE_NAME = 'refreshToken'
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  path: '/api/v1/auth',
}

function sendSession(res, status, { refreshToken, ...body }) {
  res.cookie(COOKIE_NAME, refreshToken, {
    ...COOKIE_OPTIONS,
    maxAge: authService.REFRESH_TOKEN_MS,
  })
  res.status(status).json(body)
}

export async function signup(req, res) {
  const session = await authService.signup(req.body)
  sendSession(res, 201, session)
}

export async function login(req, res) {
  const session = await authService.login(req.body)
  sendSession(res, 200, session)
}

export async function refresh(req, res) {
  const session = await authService.refresh(req.cookies[COOKIE_NAME])
  sendSession(res, 200, session)
}

export async function logout(req, res) {
  await authService.logout(req.cookies[COOKIE_NAME])
  res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS)
  res.status(204).end()
}

export async function getMe(req, res) {
  const user = await authService.getMe(req.user.id)
  res.json({ user })
}
