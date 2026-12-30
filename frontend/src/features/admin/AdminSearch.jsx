import { Button } from '../../components/ui/Button.jsx'
import { Input } from '../../components/ui/Input.jsx'

export function AdminSearch({ label, value, onSearch }) {
  const handleSubmit = (event) => {
    event.preventDefault()
    onSearch(new FormData(event.currentTarget).get('q').trim())
  }

  return (
    <form role="search" aria-label={label} onSubmit={handleSubmit} className="flex items-end gap-2">
      {/* The key resets the box when the URL changes, for example on Back. */}
      <Input key={value} type="search" name="q" label={label} defaultValue={value} />
      <Button type="submit" variant="secondary">
        Search
      </Button>
    </form>
  )
}
