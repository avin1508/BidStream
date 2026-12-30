import { CONDITION_OPTIONS, getLabel } from '../../components/auction/listingOptions.js'

export function AuctionDetails({ auction }) {
  return (
    <section aria-labelledby="details-heading">
      <h2 id="details-heading" className="text-lg font-semibold">
        Details
      </h2>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
        <dt className="text-muted">Condition</dt>
        <dd>{getLabel(CONDITION_OPTIONS, auction.condition)}</dd>
        <dt className="text-muted">Seller</dt>
        <dd>{auction.seller.name}</dd>
      </dl>
      <p className="mt-4 whitespace-pre-line">{auction.description}</p>
    </section>
  )
}
