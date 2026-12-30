import { setupServer } from 'msw/node'
import { handlers } from '../api/mocks/handlers.js'

export const server = setupServer(...handlers)
