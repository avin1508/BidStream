import { formatCountdown, formatTimeAgo } from './time.js'

test.each([
  [93784000, '1d 02:03:04'],
  [27000, '00:00:27'],
  [1, '00:00:01'],
  [0, '00:00:00'],
  [-5000, '00:00:00'],
])('formats %i ms left as %s', (ms, expected) => {
  expect(formatCountdown(ms)).toBe(expected)
})

test.each([
  [-300, '0s ago'],
  [5000, '5s ago'],
  [150000, '2m ago'],
  [7200000, '2h ago'],
  [172800000, '2d ago'],
])('formats %i ms ago as %s', (ms, expected) => {
  expect(formatTimeAgo(ms)).toBe(expected)
})
