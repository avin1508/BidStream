import { useEffect, useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import { ButtonLink } from '../../components/ui/ButtonLink.jsx'
import { Input } from '../../components/ui/Input.jsx'
import { formatPaise, paiseToRupees, rupeesToPaise } from '../../utils/money.js'

const BIG_STEP_PAISE = 50000

export function BidForm({ minNextBidPaise, minIncrementPaise, disabled, onPlaceBid }) {
  const [amount, setAmount] = useState(paiseToRupees(minNextBidPaise))
  const [lastMinPaise, setLastMinPaise] = useState(minNextBidPaise)
  const [error, setError] = useState(null)
  const [isPlacing, setIsPlacing] = useState(false)
  const [waitSeconds, setWaitSeconds] = useState(0)

  // Someone else bid: move the box up, but keep an amount that is still high enough.
  if (minNextBidPaise !== lastMinPaise) {
    setLastMinPaise(minNextBidPaise)
    const typedPaise = rupeesToPaise(amount)
    if (typedPaise === null || typedPaise < minNextBidPaise) {
      setAmount(paiseToRupees(minNextBidPaise))
    }
  }

  useEffect(() => {
    if (waitSeconds === 0) return
    const timer = setTimeout(() => setWaitSeconds(waitSeconds - 1), 1000)
    return () => clearTimeout(timer)
  }, [waitSeconds])

  const changeAmount = (text) => {
    setAmount(text)
    setError(null)
  }

  const addToAmount = (stepPaise) => {
    changeAmount(paiseToRupees((rupeesToPaise(amount) ?? minNextBidPaise) + stepPaise))
  }

  const showBidError = ({ code, message, details }) => {
    if (code === 'RATE_LIMITED') {
      setWaitSeconds(details.retryAfterSeconds)
      return
    }
    if (code === 'BID_TOO_LOW') setAmount(paiseToRupees(details.minNextBidPaise))
    setError({ code, message })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const amountPaise = rupeesToPaise(amount)

    if (amountPaise === null) {
      setError({ message: 'Enter an amount like 1500' })
      return
    }
    if (amountPaise < minNextBidPaise) {
      setError({ message: `The minimum bid is ${formatPaise(minNextBidPaise)}` })
      return
    }

    setError(null)
    setIsPlacing(true)
    try {
      await onPlaceBid(amountPaise)
    } catch (bidError) {
      showBidError(bidError)
    } finally {
      setIsPlacing(false)
    }
  }

  const steps = [...new Set([minIncrementPaise, minIncrementPaise * 2, BIG_STEP_PAISE])]
  const isWaiting = waitSeconds > 0

  return (
    <form noValidate onSubmit={handleSubmit}>
      {/* A disabled fieldset locks every control inside it. */}
      <fieldset disabled={disabled || isPlacing} className="space-y-3">
        <Input
          label="Your bid (₹)"
          inputMode="decimal"
          autoComplete="off"
          value={amount}
          onChange={(event) => changeAmount(event.target.value)}
        />
        <div className="flex gap-2">
          {steps.map((stepPaise) => (
            <Button
              key={stepPaise}
              variant="secondary"
              className="flex-1"
              onClick={() => addToAmount(stepPaise)}
            >
              +{formatPaise(stepPaise)}
            </Button>
          ))}
        </div>
        <Button
          type="submit"
          loading={isPlacing}
          loadingText="Placing…"
          disabled={isWaiting}
          className="w-full"
        >
          Place bid
        </Button>
      </fieldset>

      {isWaiting && (
        <p className="mt-3 text-sm text-danger">Slow down, try again in {waitSeconds}s</p>
      )}
      {error && (
        <div role="alert" className="mt-3 text-sm text-danger">
          <p>{error.message}</p>
          {error.code === 'INSUFFICIENT_FUNDS' && (
            <ButtonLink to="/wallet" variant="secondary" className="mt-2">
              Add money
            </ButtonLink>
          )}
        </div>
      )}
    </form>
  )
}
