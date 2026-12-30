import { AppError } from './AppError.js'

export function notFound(req, res, next) {
  next(new AppError('NOT_FOUND', 404, `No route for ${req.method} ${req.path}`))
}

function toAppError(error) {
  if (error instanceof AppError) return error
  if (error.type === 'entity.parse.failed') {
    return new AppError('VALIDATION_FAILED', 400, 'The request body is not valid JSON')
  }
  return new AppError('INTERNAL', 500, 'Something went wrong. Please try again.')
}

// Express knows this is an error handler by its four parameters, so keep `next`.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  const { code, status, message, details } = toAppError(error)
  if (status === 500) console.error(req.id, error)

  res.status(status).json({ error: { code, message, details, requestId: req.id } })
}