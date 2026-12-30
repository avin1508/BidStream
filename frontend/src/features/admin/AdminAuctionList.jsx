import { Link } from 'react-router'
import { describePrice } from '../../components/auction/auctionPrice.js'
import { AuctionStatusBadge } from '../../components/auction/AuctionStatusBadge.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { PagedList } from '../../components/ui/PagedList.jsx'
import { Price } from '../../components/ui/Price.jsx'
import { Skeleton } from '../../components/ui/Skeleton.jsx'
import { formatDateTime } from '../../utils/time.js'
import { AdminTable } from './AdminTable.jsx'

// An admin can cancel until the auction is settled (F6 in docs/REQUIREMENTS.md).
const CANCELLABLE = ['scheduled', 'live', 'ended']

// The other props go to PagedList: status, errorMessage, onRetry, hasMore, onLoadMore.
export function AdminAuctionList({ auctions = [], onCancel, ...listProps }) {
  return (
    <PagedList
      {...listProps}
      isEmpty={auctions.length === 0}
      skeleton={<Skeleton className="h-64" />}
      empty={<EmptyState title="No auctions found" />}
    >
      <AdminTable label="Auctions" columns={['Title', 'Status', 'Price', 'Bids', 'Ends', 'Action']}>
        {auctions.map((auction) => (
          <tr key={auction.id}>
            <th scope="row" className="font-normal">
              <Link to={`/auctions/${auction.id}`} className="hover:text-accent">
                {auction.title}
              </Link>
            </th>
            <td>
              <AuctionStatusBadge status={auction.status} />
            </td>
            <td>
              <Price paise={describePrice(auction).paise} />
            </td>
            <td className="tabular-nums">{auction.bidCount}</td>
            <td>{formatDateTime(auction.endsAt)}</td>
            <td>
              {CANCELLABLE.includes(auction.status) && (
                <Button variant="secondary" onClick={() => onCancel(auction)}>
                  Cancel
                  <span className="sr-only">: {auction.title}</span>
                </Button>
              )}
            </td>
          </tr>
        ))}
      </AdminTable>
    </PagedList>
  )
}
