const rupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  trailingZeroDisplay: 'stripIfInteger',
})

// The API sends money as integer paise. Convert to rupees only for display.
export function formatPaise(paise) {
  return rupeeFormatter.format(paise / 100)
}
