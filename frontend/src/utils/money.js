const rupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  trailingZeroDisplay: 'stripIfInteger',
})

// The API sends money as integer paise. Convert to rupees only for display.
export function formatPaise(paise) {
  return rupeeFormatter.format(paise / 100)
}

// The plain number for an input box: 150050 → "1500.5".
export function paiseToRupees(paise) {
  return String(paise / 100)
}

// Turns typed rupees ("1500" or "1500.50") into paise. Returns null if the text is not an amount.
// Works on the text, because 1.15 * 100 is not exactly 115 in JavaScript.
export function rupeesToPaise(text) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text.trim())
  if (!match) return null
  const [, rupees, paise = ''] = match
  return Number(rupees) * 100 + Number(paise.padEnd(2, '0'))
}
