import { useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import { Dialog } from '../../components/ui/Dialog.jsx'

function StatusForm({ isBanned, onConfirm }) {
  const [error, setError] = useState(null)
  const [isSaving, setIsSaving] = useState(false)

  const handleClick = async () => {
    setError(null)
    setIsSaving(true)
    try {
      await onConfirm()
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <p>
        {isBanned
          ? 'They can log in, bid and sell again.'
          : 'They will not be able to log in, bid or sell.'}
      </p>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <Button
        variant={isBanned ? 'primary' : 'danger'}
        loading={isSaving}
        loadingText="Saving…"
        className="w-full"
        onClick={handleClick}
      >
        {isBanned ? 'Unban user' : 'Ban user'}
      </Button>
    </div>
  )
}

// `user` is null while the dialog is closed. `onConfirm()` returns a promise.
export function UserStatusDialog({ user, onClose, onConfirm }) {
  const isBanned = user?.status === 'banned'
  return (
    <Dialog
      open={user !== null}
      onClose={onClose}
      title={`${isBanned ? 'Unban' : 'Ban'} ${user?.name ?? ''}?`}
    >
      <StatusForm isBanned={isBanned} onConfirm={onConfirm} />
    </Dialog>
  )
}
