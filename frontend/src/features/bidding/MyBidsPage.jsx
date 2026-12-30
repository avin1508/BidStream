import { useSearchParams } from 'react-router'
import { TabLinks } from '../../components/ui/TabLinks.jsx'
import { sampleMyBids } from '../../sampleData.js'
import { MyBids } from './MyBids.jsx'

const TABS = [
  { value: 'leading', label: 'Leading', emptyTitle: "You're not leading any auction" },
  { value: 'outbid', label: 'Outbid', emptyTitle: 'Nobody has outbid you' },
  { value: 'won', label: 'Won', emptyTitle: 'No wins yet' },
  { value: 'lost', label: 'Lost', emptyTitle: 'No lost auctions' },
].map((tab) => ({ ...tab, to: `/me/bids?status=${tab.value}` }))

export function MyBidsPage() {
  const [searchParams] = useSearchParams()
  const tab = TABS.find(({ value }) => value === searchParams.get('status')) ?? TABS[0]

  return (
    <>
      <h1 className="text-2xl font-bold">My bids</h1>
      <div className="mt-6">
        <TabLinks label="Bid status" tabs={TABS} value={tab.value} />
      </div>
      <div className="mt-6">
        {/* UI phase only: the API step replaces the sample with GET /me/bids?status= */}
        <MyBids
          status="succeeded"
          items={sampleMyBids.filter((item) => item.state === tab.value)}
          emptyTitle={tab.emptyTitle}
        />
      </div>
    </>
  )
}
