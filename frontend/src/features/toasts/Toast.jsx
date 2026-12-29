import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { removeToast } from './toastsSlice.js'

const VISIBLE_MS = 5000

export function Toast({ id, message }) {
  const dispatch = useDispatch()

  useEffect(() => {
    const timer = setTimeout(() => dispatch(removeToast(id)), VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [dispatch, id])

  return (
    <div className="flex items-start justify-between gap-3 rounded-lg border border-border bg-surface p-3 shadow-lg">
      <p>{message}</p>
      <button
        type="button"
        aria-label="Dismiss"
        className="text-muted hover:text-text"
        onClick={() => dispatch(removeToast(id))}
      >
        ✕
      </button>
    </div>
  )
}
