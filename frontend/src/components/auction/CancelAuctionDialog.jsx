import { useState } from 'react'
import { Button } from '../ui/Button.jsx'
import { Dialog } from '../ui/Dialog.jsx'
import { Textarea } from '../ui/Textarea.jsx'

function CancelForm({ onConfirm }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState(null)
  const [isCancelling, setIsCancelling] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!reason.trim()) {
      setError('Enter a reason')
      return
    }

    setError(null)
    setIsCancelling(true)
    try {
      await onConfirm(reason.trim())
    } catch (cancelError) {
      setError(cancelError.message)
    } finally {
      setIsCancelling(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <Textarea
        label="Reason"
        hint="Everyone who opens the auction can read this."
        error={error}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
      />
      <Button
        type="submit"
        variant="danger"
        loading={isCancelling}
        loadingText="Cancelling…"
        className="w-full"
      >
        Cancel this auction
      </Button>
    </form>
  )
}

// `auction` is null while the dialog is closed. `onConfirm(reason)` returns a promise.
export function CancelAuctionDialog({ auction, onClose, onConfirm }) {
  return (
    <Dialog open={auction !== null} onClose={onClose} title={`Cancel ${auction?.title ?? ''}?`}>
      <CancelForm onConfirm={onConfirm} />
    </Dialog>
  )
}
