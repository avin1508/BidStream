import { describePrice } from '../../components/auction/auctionPrice.js'
import { ButtonLink } from '../../components/ui/ButtonLink.jsx'
import { Price } from '../../components/ui/Price.jsx'
import { useNow } from '../../hooks/useNow.js'
import { formatCountdown } from '../../utils/time.js'

function TimeLeft({ endsAt }) {
  const msLeft = new Date(endsAt).getTime() - useNow()
  return (
    <p className="text-sm text-muted tabular-nums">
      {msLeft > 0 ? `Ends in ${formatCountdown(msLeft)}` : 'Ending…'}
    </p>
  )
}

// `item` is one item of GET /me/bids: { auction, myTopBidPaise, state }.
export function MyBidRow({ item }) {
  const { auction, myTopBidPaise, state } = item
  const price = describePrice(auction)

  return (
    <li className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-surface p-4">
      <img src={auction.coverImageUrl} alt="" className="aspect-4/3 w-24 rounded-lg object-cover" />
      <div className="min-w-0 flex-1">
        <h2 className="truncate font-semibold">{auction.title}</h2>
        {auction.status === 'live' && <TimeLeft endsAt={auction.endsAt} />}
      </div>
      <dl className="flex gap-6 text-right">
        <div>
          <dt className="text-sm text-muted">Your bid</dt>
          <dd>
            <Price paise={myTopBidPaise} className="font-semibold" />
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{price.label}</dt>
          <dd>
            <Price paise={price.paise} className="font-semibold" />
          </dd>
        </div>
      </dl>
      <ButtonLink
        to={`/auctions/${auction.id}`}
        variant={state === 'outbid' ? 'primary' : 'secondary'}
      >
        {state === 'outbid' ? 'Bid again' : 'View'}
        <span className="sr-only">: {auction.title}</span>
      </ButtonLink>
    </li>
  )
}
