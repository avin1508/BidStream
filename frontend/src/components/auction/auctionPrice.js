// The one price to show for an auction, and what to call it.
export function describePrice({ status, startingPricePaise, currentPricePaise }) {
  if (currentPricePaise === null) return { label: 'Starting price', paise: startingPricePaise }
  const isOver = status === 'ended' || status === 'settled'
  return { label: isOver ? 'Final price' : 'Current bid', paise: currentPricePaise }
}
