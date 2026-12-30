import auctionsReducer, { fetchHome } from './auctionsSlice.js'

function homeWith(auction) {
  return fetchHome.fulfilled({ live: [auction], endingSoon: [auction], hot: [] }, 'request-1')
}

test('stores an auction once, and lists hold only its id', () => {
  const state = auctionsReducer(undefined, homeWith({ id: '1', rev: 5, currentPricePaise: 5000 }))

  expect(state.ids).toEqual(['1'])
  expect(state.home.live).toEqual(['1'])
  expect(state.home.endingSoon).toEqual(['1'])
})

test('an older response does not overwrite a newer price', () => {
  const newer = auctionsReducer(undefined, homeWith({ id: '1', rev: 5, currentPricePaise: 5000 }))
  const state = auctionsReducer(newer, homeWith({ id: '1', rev: 4, currentPricePaise: 4000 }))

  expect(state.entities['1'].currentPricePaise).toBe(5000)
})
