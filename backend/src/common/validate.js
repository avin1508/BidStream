import { AppError } from './AppError.js'

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body)

    if (!result.success) {
      const fields = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }))
      throw new AppError('VALIDATION_FAILED', 400, 'Some fields are not valid', { fields })
    }

    req.body = result.data
    next()
  }
}
