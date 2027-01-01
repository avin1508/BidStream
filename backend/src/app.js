import express from 'express'
import { errorHandler, notFound } from './common/errorHandler.js'
import { requestId } from './common/requestId.js'
import { authRoutes } from './modules/auth/auth.routes.js'
import cookieParser from 'cookie-parser'

export function createApp() {
  const app = express()

  app.use(requestId)
  app.use(express.json())
  app.use(cookieParser())

  app.get('/health/live', (req, res) => {
    res.json({ status: 'ok' })
  })

  app.use('/api/v1/auth', authRoutes)

  app.use(notFound)
  app.use(errorHandler)

  return app
}
