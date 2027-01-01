import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { AppError } from './AppError.js'

function readToken(req) {
  const [scheme, token] = (req.get('authorization') ?? '').split(' ')
  return scheme === 'Bearer' ? token : undefined
}

export function requireAuth(req, res, next) {
  try {
    const payload = jwt.verify(readToken(req), env.JWT_SECRET, { algorithms: ['HS256'] })
    req.user = { id: payload.sub, role: payload.role }
  } catch {
    throw new AppError('UNAUTHENTICATED', 401, 'Please log in')
  }

  next()
}
