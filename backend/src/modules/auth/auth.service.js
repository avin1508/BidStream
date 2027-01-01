import bcrypt from 'bcrypt'
import { AppError } from '../../common/AppError.js'
import { createAccessToken } from './token.js'
import { User } from './user.model.js'

const HASH_COST = 10
const DUPLICATE_KEY = 11000
// Compared when the email does not exist, so both cases take the same time.
const FAKE_HASH = await bcrypt.hash('no-such-user', HASH_COST)

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
  }
}

function startSession(user) {
  return { user: toPublicUser(user), accessToken: createAccessToken(user) }
}

export async function signup({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, HASH_COST)

  try {
    const user = await User.create({ name, email, passwordHash })
    return startSession(user)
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
