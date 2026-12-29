import { configureStore } from '@reduxjs/toolkit'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { addToast, ToastList, toastsReducer } from './index.js'

const MESSAGE = 'You have been outbid'

function renderWithToast() {
  const store = configureStore({ reducer: { toasts: toastsReducer } })
  render(
    <Provider store={store}>
      <ToastList />
    </Provider>,
  )
  act(() => store.dispatch(addToast({ id: '1', message: MESSAGE })))
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

test('removes a toast when it is dismissed', () => {
  renderWithToast()
  expect(screen.getByText(MESSAGE)).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
  expect(screen.queryByText(MESSAGE)).not.toBeInTheDocument()
})

test('hides a toast on its own after 5 seconds', () => {
  renderWithToast()

  act(() => vi.advanceTimersByTime(4999))
  expect(screen.getByText(MESSAGE)).toBeInTheDocument()

  act(() => vi.advanceTimersByTime(1))
  expect(screen.queryByText(MESSAGE)).not.toBeInTheDocument()
})
