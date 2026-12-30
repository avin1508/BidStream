import { formatPaise, rupeesToPaise } from './money.js'

test.each([
  [0, '₹0'],
  [150000, '₹1,500'],
  [10000000, '₹1,00,000'],
  [150050, '₹1,500.50'],
])('formats %i paise as %s', (paise, expected) => {
  expect(formatPaise(paise)).toBe(expected)
})

test.each([
  ['1500', 150000],
  [' 1500.5 ', 150050],
  ['1.15', 115],
  ['', null],
  ['-5', null],
  ['1.234', null],
  ['abc', null],
])('turns "%s" rupees into %s paise', (text, expected) => {
  expect(rupeesToPaise(text)).toBe(expected)
})
