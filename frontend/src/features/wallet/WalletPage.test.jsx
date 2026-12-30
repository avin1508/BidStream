import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { store } from '../../app/store.js'
import { WalletPage } from './index.js'

async function openAddMoney() {
  render(
    <Provider store={store}>
      <MemoryRouter>
        <WalletPage />
      </MemoryRouter>
    </Provider>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Add money' }))
  return within(screen.getByRole('dialog', { name: 'Add money' }))
}

test('adding money raises the balance and adds a transaction', async () => {
  const dialog = await openAddMoney()
  await userEvent.click(dialog.getByRole('button', { name: '₹500' }))
  await userEvent.click(dialog.getByRole('button', { name: 'Continue to payment' }))

  expect(await screen.findByText('₹12,500')).toBeInTheDocument()
  expect(screen.getByText('+₹500')).toBeInTheDocument()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test.each(['', '99', '100001'])('refuses the amount "%s"', async (amount) => {
  const dialog = await openAddMoney()
  if (amount) await userEvent.type(dialog.getByLabelText('Amount (₹)'), amount)
  await userEvent.click(dialog.getByRole('button', { name: 'Continue to payment' }))

  expect(dialog.getByText('Enter an amount from ₹100 to ₹1,00,000')).toBeInTheDocument()
})

test('Close hides the dialog', async () => {
  const dialog = await openAddMoney()
  await userEvent.click(dialog.getByRole('button', { name: 'Close' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
