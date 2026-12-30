import { Button } from '../../components/ui/Button.jsx'
import { Select } from '../../components/ui/Select.jsx'

const RESULT_OPTIONS = [
  { value: 'accept', label: 'Accepted' },
  { value: 'lost_race', label: 'Someone was faster' },
  { value: 'no_money', label: 'Not enough money' },
  { value: 'rate_limited', label: 'Too many bids' },
]

// UI phase only: shows every state of the bid panel without a server.
export function SampleControls({ nextResult, setNextResult, outbid, endAuction }) {
  return (
    <section
      aria-label="Test controls"
      className="mt-10 flex flex-wrap items-end gap-3 rounded-xl border border-dashed border-border p-4"
    >
      <Select
        label="Test: my next bid is"
        options={RESULT_OPTIONS}
        value={nextResult}
        onChange={(event) => setNextResult(event.target.value)}
      />
      <Button variant="secondary" onClick={outbid}>
        Test: someone else bids
      </Button>
      <Button variant="secondary" onClick={endAuction}>
        Test: end auction
      </Button>
    </section>
  )
}
