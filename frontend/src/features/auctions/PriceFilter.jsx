import { useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import { Input } from '../../components/ui/Input.jsx'
import { paiseToRupees, rupeesToPaise } from '../../utils/money.js'

const toText = (paise) => (paise === null ? '' : paiseToRupees(paise))

export function PriceFilter({ minPricePaise, maxPricePaise, onApply }) {
  const [min, setMin] = useState(toText(minPricePaise))
  const [max, setMax] = useState(toText(maxPricePaise))
  const [error, setError] = useState(null)

  const handleSubmit = (event) => {
    event.preventDefault()
    const minPaise = rupeesToPaise(min)
    const maxPaise = rupeesToPaise(max)

    if ((min.trim() && minPaise === null) || (max.trim() && maxPaise === null)) {
      setError('Enter an amount like 1500')
      return
    }
    if (minPaise !== null && maxPaise !== null && minPaise > maxPaise) {
      setError('Min price is more than max price')
      return
    }
    setError(null)
    onApply({ minPricePaise: minPaise, maxPricePaise: maxPaise })
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className="flex items-end gap-2">
        <Input
          label="Min price (₹)"
          inputMode="decimal"
          value={min}
          onChange={(event) => setMin(event.target.value)}
          className="min-w-0 flex-1"
        />
        <Input
          label="Max price (₹)"
          inputMode="decimal"
          value={max}
          onChange={(event) => setMax(event.target.value)}
          className="min-w-0 flex-1"
        />
        <Button type="submit" variant="secondary">
          Apply
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </form>
  )
}
