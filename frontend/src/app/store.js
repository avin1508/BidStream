import { configureStore } from '@reduxjs/toolkit'
import { auctionsReducer } from '../features/auctions/index.js'
import { toastsReducer } from '../features/toasts/index.js'

export const store = configureStore({
  reducer: {
    auctions: auctionsReducer,
    toasts: toastsReducer,
  },
})
