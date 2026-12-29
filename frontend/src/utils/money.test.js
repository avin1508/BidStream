import { formatPaise } from './money.js'

test.each([
  [0, '₹0'],
  [150000, '₹1,500'],
  [10000000, '₹1,00,000'],
  [150050, '₹1,500.50'],
])('formats %i paise as %s', (paise, expected) => {
  expect(formatPaise(paise)).toBe(expected)
})
