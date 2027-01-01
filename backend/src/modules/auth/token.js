import jwt from 'jsonwebtoken'
import { env } from '../../config/env.js'

export function createAccessToken(user) {
  return jwt.sign({ role: user.role }, env.JWT_SECRET, { subject: user.id, expiresIn: '15m' })
}
