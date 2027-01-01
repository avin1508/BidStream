import jwt from 'jsonwebtoken'
import { createHash, randomBytes } from 'node:crypto'
import { env } from '../../config/env.js'

export function createAccessToken(user) {
  return jwt.sign({ role: user.role }, env.JWT_SECRET, { subject: user.id, expiresIn: '15m' })
}

export function createRefreshToken() {
  return randomBytes(32).toString('base64url')
}

export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}
