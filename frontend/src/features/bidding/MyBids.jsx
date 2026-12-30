import { ButtonLink } from '../../components/ui/ButtonLink.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { PagedList } from '../../components/ui/PagedList.jsx'
import { Skeleton } from '../../components/ui/Skeleton.jsx'
import { MyBidRow } from './MyBidRow.jsx'

// The other props go to PagedList: status, errorMessage, onRetry, hasMore, onLoadMore.
export function MyBids({ items = [], emptyTitle, ...listProps }) {
  return (
    <PagedList
      {...listProps}
      isEmpty={items.length === 0}
      skeleton={
        <div className="space-y-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      }
      empty={
        <EmptyState title={emptyTitle}>
          <ButtonLink to="/auctions" variant="secondary">
            Browse auctions
          </ButtonLink>
        </EmptyState>
      }
    >
      <ul className="space-y-3">
        {items.map((item) => (
          <MyBidRow key={item.auction.id} item={item} />
        ))}
      </ul>
    </PagedList>
  )
}
