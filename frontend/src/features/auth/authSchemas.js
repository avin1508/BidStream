import { z } from 'zod'

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address'))

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
})

export const signupSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name').max(50, 'Use 50 characters or fewer'),
  email,
  password: z.string().min(8, 'Use at least 8 characters'),
})
