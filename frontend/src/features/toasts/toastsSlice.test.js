import toastsReducer, { addToast, removeToast } from './toastsSlice.js'

const outbid = { id: '1', message: 'You have been outbid' }
const won = { id: '2', message: 'You won' }

test('addToast adds to the end of the list', () => {
  expect(toastsReducer([outbid], addToast(won))).toEqual([outbid, won])
})

test('removeToast removes only the toast with that id', () => {
  expect(toastsReducer([outbid, won], removeToast('1'))).toEqual([won])
})
