import * as authService from './auth.service.js'

export async function signup(req, res) {
  const user = await authService.signup(req.body)
  res.status(201).json({ user })
}