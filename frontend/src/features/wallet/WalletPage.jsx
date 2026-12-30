import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { Dialog } from '../../components/ui/Dialog.jsx'
import { sampleTransactions, sampleWallet } from '../../sampleData.js'
import { formatPaise } from '../../utils/money.js'
import { addToast } from '../toasts/index.js'
import { AddMoneyForm } from './AddMoneyForm.jsx'
import { TransactionList } from './TransactionList.jsx'
import { WalletOverview } from './WalletOverview.jsx'

export function WalletPage() {
  const dispatch = useDispatch()
  const [isAddingMoney, setIsAddingMoney] = useState(false)
  const [wallet, setWallet] = useState(sampleWallet)
  const [transactions, setTransactions] = useState(sampleTransactions)

  // UI phase only: Razorpay replaces this, and the server credits the wallet from its webhook.
  const addMoney = async (amountPaise) => {
    await new Promise((resolve) => setTimeout(resolve, 600))
    const availablePaise = wallet.availablePaise + amountPaise
    const id = crypto.randomUUID()

    setWallet({ ...wallet, availablePaise })
    setTransactions([
      {
        id,
        type: 'topup',
        amountPaise,
        balanceAfterPaise: availablePaise,
        ref: { kind: 'payment', id },
        title: null,
        createdAt: new Date().toISOString(),
      },
      ...transactions,
    ])
    setIsAddingMoney(false)
    dispatch(addToast({ id, message: `${formatPaise(amountPaise)} added to your wallet` }))
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Wallet</h1>
      <div className="mt-6">
        <WalletOverview
          status="succeeded"
          wallet={wallet}
          onAddMoney={() => setIsAddingMoney(true)}
        />
      </div>

      <section aria-labelledby="transactions-heading" className="mt-8">
        <h2 id="transactions-heading" className="text-lg font-semibold">
          Transactions
        </h2>
        <div className="mt-3">
          <TransactionList status="succeeded" transactions={transactions} />
        </div>
      </section>

      <Dialog open={isAddingMoney} onClose={() => setIsAddingMoney(false)} title="Add money">
        <AddMoneyForm onSubmit={addMoney} />
      </Dialog>
    </>
  )
}
