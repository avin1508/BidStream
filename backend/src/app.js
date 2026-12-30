import express from 'express'
import { errorHandler, notFound } from './common/errorHandler.js'
import { requestId } from './common/requestId.js'

export function createApp() {
    const app = express()

    app.use(requestId)
    app.use(express.json())

    app.get('/health/live', (req, res) => {
        res.json({ status: 'ok' })
    })

    app.use(notFound)
    app.use(errorHandler)

    return app
}