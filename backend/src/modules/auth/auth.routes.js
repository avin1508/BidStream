import { Router } from 'express'
import { requireAuth } from '../../common/requireAuth.js'
import { validate } from '../../common/validate.js'
import * as authController from './auth.controller.js'
import { loginSchema, signupSchema } from './auth.schemas.js'

export const authRoutes = Router()

authRoutes.post('/signup', validate(signupSchema), authController.signup)
authRoutes.post('/login', validate(loginSchema), authController.login)
authRoutes.post('/refresh', authController.refresh)
authRoutes.post('/logout', authController.logout)
authRoutes.get('/me', requireAuth, authController.getMe)
