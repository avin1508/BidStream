import { Button } from './Button.jsx'
import { ErrorState } from './ErrorState.jsx'

// The states every list shares. `status` is 'loading', 'failed' or 'succeeded'.
// `skeleton` shows while loading, and `empty` when there is nothing to list.
export function PagedList({
  status,
  errorMessage,
  onRetry,
  isEmpty,
  skeleton,
  empty,
  hasMore = false,
  onLoadMore,
  children,
}) {
  if (status === 'loading') return skeleton
  if (status === 'failed') return <ErrorState message={errorMessage} onRetry={onRetry} />
  if (isEmpty) return empty

  return (
    <>
      {children}
      {hasMore && (
        <div className="mt-6 text-center">
          <Button variant="secondary" onClick={onLoadMore}>
            Load more
          </Button>
        </div>
      )}
    </>
  )
}
