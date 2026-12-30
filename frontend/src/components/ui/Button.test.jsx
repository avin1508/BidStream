import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button.jsx'

test('calls onClick when pressed', async () => {
  const onClick = vi.fn()
  render(<Button onClick={onClick}>Place bid</Button>)

  await userEvent.click(screen.getByRole('button', { name: 'Place bid' }))

  expect(onClick).toHaveBeenCalledTimes(1)
})

test('shows the loading text and ignores clicks while loading', async () => {
  const onClick = vi.fn()
  render(
    <Button loading loadingText="Placing…" onClick={onClick}>
      Place bid
    </Button>,
  )

  const button = screen.getByRole('button', { name: 'Placing…' })
  await userEvent.click(button)

  expect(button).toBeDisabled()
  expect(onClick).not.toHaveBeenCalled()
})
