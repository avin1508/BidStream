import { createSlice } from '@reduxjs/toolkit'

const toastsSlice = createSlice({
  name: 'toasts',
  initialState: [],
  reducers: {
    addToast(state, action) {
      state.push(action.payload)
    },
    removeToast(state, action) {
      return state.filter((toast) => toast.id !== action.payload)
    },
  },
})

export const { addToast, removeToast } = toastsSlice.actions
export default toastsSlice.reducer
