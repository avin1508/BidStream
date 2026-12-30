const BASE_URL = '/api/v1'

export class ApiError extends Error {
  constructor({ status, code, message, details, requestId }) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
    this.requestId = requestId
  }
}

export async function request(path, { method = 'GET', body, headers } = {}) {
  let response
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers: body === undefined ? headers : { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
    })
  } catch {
    // fetch only rejects when no response arrived at all.
    throw new ApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Could not reach the server. Check your connection.',
    })
  }

  if (!response.ok) throw await toApiError(response)
  if (response.status === 204) return null
  return response.json()
}

async function toApiError(response) {
  // A proxy can answer with an HTML error page, so the body may not be JSON.
  const body = await response.json().catch(() => null)

  return new ApiError({
    status: response.status,
    code: 'UNKNOWN_ERROR',
    message: 'Something went wrong. Please try again.',
    ...body?.error,
  })
}
