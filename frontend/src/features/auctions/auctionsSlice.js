import { createAsyncThunk, createEntityAdapter, createSlice } from '@reduxjs/toolkit'
import { ApiError, request } from '../../api/client.js'

export const fetchHome = createAsyncThunk(
  'auctions/fetchHome',
  async (_, { rejectWithValue }) => {
    try {
      return await request('/auctions/home')
    } catch (error) {
      if (!(error instanceof ApiError)) throw error
      return rejectWithValue({ code: error.code, message: error.message })
    }
  },
  {
    // Skip the request if the same one is already running.
    condition: (_, { getState }) => getState().auctions.home.status !== 'loading',
  },
)

const auctionsAdapter = createEntityAdapter()

const initialState = auctionsAdapter.getInitialState({
  home: { status: 'idle', error: null, live: [], endingSoon: [], hot: [] },
})

// A slow response can arrive after a newer update, so a lower rev is dropped (ADR 0012).
function saveAuctions(state, auctions) {
  const fresh = auctions.filter((auction) => {
    const saved = state.entities[auction.id]
    return !saved || auction.rev >= saved.rev
  })
  auctionsAdapter.upsertMany(state, fresh)
}

const toId = (auction) => auction.id

const auctionsSlice = createSlice({
  name: 'auctions',
  initialState,  
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHome.pending, (state) => {
        state.home.status = 'loading'
        state.home.error = null
      })
      .addCase(fetchHome.fulfilled, (state, action) => {
        const { live, endingSoon, hot } = action.payload
        saveAuctions(state, [...live, ...endingSoon, ...hot])
        state.home = {
          status: 'succeeded',
          error: null,
          live: live.map(toId),
          endingSoon: endingSoon.map(toId),
          hot: hot.map(toId),
        }
      })
      .addCase(fetchHome.rejected, (state, action) => {
        state.home.status = 'failed'
        state.home.error = action.payload ?? { message: 'Something went wrong.' }
      })
  },
})

export const { selectById: selectAuctionById } = auctionsAdapter.getSelectors(
  (state) => state.auctions,
)
export const selectHome = (state) => state.auctions.home

export default auctionsSlice.reducer
