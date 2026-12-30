import { useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import { Input } from '../../components/ui/Input.jsx'
import { formatPaise, paiseToRupees, rupeesToPaise } from '../../utils/money.js'

const MIN_PAISE = 10000
const MAX_PAISE = 10000000
const QUICK_PAISE = [50000, 100000, 500000]
const LIMITS = `${formatPaise(MIN_PAISE)} to ${formatPaise(MAX_PAISE)}`

// `onSubmit(amountPaise)` returns a promise.
export function AddMoneyForm({ onSubmit }) {
  const [amount, setAmount] = useState('')
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const changeAmount = (text) => {
    setAmount(text)
    setError(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const amountPaise = rupeesToPaise(amount)
    if (amountPaise === null || amountPaise < MIN_PAISE || amountPaise > MAX_PAISE) {
      setError(`Enter an amount from ${LIMITS}`)
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit(amountPaise)
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <fieldset disabled={isSubmitting} className="space-y-4">
        <Input
          label="Amount (₹)"
          inputMode="decimal"
          autoComplete="off"
          hint={LIMITS}
          error={error}
          value={amount}
          onChange={(event) => changeAmount(event.target.value)}
        />
        <div className="flex gap-2">
          {QUICK_PAISE.map((paise) => (
            <Button
              key={paise}
              variant="secondary"
              className="flex-1"
              onClick={() => changeAmount(paiseToRupees(paise))}
            >
              {formatPaise(paise)}
            </Button>
          ))}
        </div>
        <Button type="submit" loading={isSubmitting} loadingText="Please wait…" className="w-full">
          Continue to payment
        </Button>
      </fieldset>
    </form>
  )
}
