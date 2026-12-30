import { act, render, screen } from '@testing-library/react'
import { Countdown } from './Countdown.jsx'

const START = new Date('2027-01-04T10:00:00Z')

beforeEach(() => vi.useFakeTimers({ now: START }))
afterEach(() => vi.useRealTimers())

function renderEndingIn(seconds) {
  const until = new Date(START.getTime() + seconds * 1000).toISOString()
  render(<Countdown label="Ends in" until={until} overText="Ending…" />)
  return screen.getByRole('timer')
}

test('counts down every second', () => {
  const timer = renderEndingIn(90)
  expect(timer).toHaveTextContent('00:01:30')

  act(() => vi.advanceTimersByTime(1000))
  expect(timer).toHaveTextContent('00:01:29')
  expect(timer).not.toHaveClass('text-danger')
})

test('turns red in the last minute, then shows the over text at zero', () => {
  const timer = renderEndingIn(61)

  act(() => vi.advanceTimersByTime(2000))
  expect(timer).toHaveClass('text-danger')

  act(() => vi.advanceTimersByTime(60_000))
  expect(timer).toHaveTextContent('Ending…')
})
