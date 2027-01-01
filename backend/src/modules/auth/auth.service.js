import bcrypt from 'bcrypt'
import { AppError } from '../../common/AppError.js'
import { User } from './user.model.js'

const HASH_COST = 10
const DUPLICATE_KEY = 11000

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
  }
}

export async function signup({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, HASH_COST)

  try {
    const user = await User.create({ name, email, passwordHash })
    return toPublicUser(user)
  } catch (error) {
    if (error.code === DUPLICATE_KEY) {
      throw new AppError('EMAIL_TAKEN', 409, 'This email is already registered')
    }
    throw error
  }
}