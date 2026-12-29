import { configureStore } from '@reduxjs/toolkit'
import { toastsReducer } from '../features/toasts/index.js'

export const store = configureStore({
  reducer: {
    toasts: toastsReducer,
  },
})
