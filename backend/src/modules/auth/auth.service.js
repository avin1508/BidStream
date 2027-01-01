import { randomUUID } from 'node:crypto'
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import { AppError } from '../../common/AppError.js'
import { createAccessToken, createRefreshToken, hashToken } from './token.js'
import { User } from './user.model.js'
import { RefreshToken } from './refreshToken.model.js'

const HASH_COST = 10
const DUPLICATE_KEY = 11000
// Compared when the email does not exist, so both cases take the same time.
const FAKE_HASH = await bcrypt.hash('no-such-user', HASH_COST)

export const REFRESH_TOKEN_MS = 30 * 24 * 60 * 60 * 1000

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
  }
}

async function startSession(user, familyId = randomUUID(), dbSession) {
  const refreshToken = createRefreshToken()
  const newToken = {
    userId: user.id,
    familyId,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_MS),
  }

  // With a session, Mongoose wants an array here.
  await RefreshToken.create([newToken], { session: dbSession })

  return { user: toPublicUser(user), accessToken: createAccessToken(user), refreshToken }
}

export async function signup({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, HASH_COST)

  try {
    const user = await User.create({ name, email, passwordHash })
    return await startSession(user)
  } catch (error) {
    if (error.code === DUPLICATE_KEY) {
      throw new AppError('EMAIL_TAKEN', 409, 'This email is already registered')
    }
    throw error
  }
}

export async function login({ email, password }) {
  const user = await User.findOne({ email })
  const isMatch = await bcrypt.compare(password, user?.passwordHash ?? FAKE_HASH)

  if (!user || !isMatch) {
    throw new AppError('INVALID_CREDENTIALS', 401, 'Wrong email or password')
  }
  if (user.status === 'banned') {
    throw new AppError('FORBIDDEN', 403, 'This account is banned')
  }

  return startSession(user)
}

function loginAgain() {
  return new AppError('UNAUTHENTICATED', 401, 'Please log in again')
}

// Marks the old token as used and saves the new one: both happen, or neither.
function rotate(tokenHash) {
  return mongoose.connection.transaction(async (dbSession) => {
    const now = new Date()
    const oldToken = await RefreshToken.findOneAndUpdate(
      { tokenHash, usedAt: null, revokedAt: null, expiresAt: { $gt: now } },
      { usedAt: now },
      { session: dbSession },
    )
    if (!oldToken) return null

    const user = await User.findById(oldToken.userId).session(dbSession)
    if (!user) throw loginAgain()
    if (user.status === 'banned') {
      throw new AppError('FORBIDDEN', 403, 'This account is banned')
    }

    return startSession(user, oldToken.familyId, dbSession)
  })
}

export async function refresh(token) {
  if (!token) throw loginAgain()

  const tokenHash = hashToken(token)
  const session = await rotate(tokenHash)
  if (session) return session

  // A used token came back, so someone may have copied it.
  const oldToken = await RefreshToken.findOne({ tokenHash })
  if (oldToken?.usedAt) {
    await revokeFamily(oldToken.familyId)
    throw new AppError('REFRESH_REUSED', 401, 'Please log in again')
  }

  throw loginAgain()
}

function revokeFamily(familyId) {
  return RefreshToken.updateMany({ familyId, revokedAt: null }, { revokedAt: new Date() })
}

export async function logout(token) {
  if (!token) return

  const savedToken = await RefreshToken.findOne({ tokenHash: hashToken(token) })
  if (savedToken) await revokeFamily(savedToken.familyId)
}

export async function getMe(userId) {
  const user = await User.findById(userId)
  if (!user) throw loginAgain()

  return toPublicUser(user)
}
