import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router'
import { addToast } from '../toasts/index.js'
import { CreateListingWizard } from './CreateListingWizard.jsx'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// UI phase only: Cloudinary replaces this. The photo never leaves the browser.
async function uploadSample(file) {
  await wait(400)
  return { publicId: crypto.randomUUID(), url: URL.createObjectURL(file), width: 400, height: 300 }
}

export function CreateListingPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // UI phase only: the API step replaces this with POST /listings and POST /auctions.
  const publish = async () => {
    await wait(600)
    const message = 'Listing is valid. Publishing is not connected yet.'
    dispatch(addToast({ id: crypto.randomUUID(), message }))
    navigate('/sell')
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold">Sell an item</h1>
      <div className="mt-6 rounded-xl border border-border bg-surface p-6">
        <CreateListingWizard onPublish={publish} onUpload={uploadSample} />
      </div>
    </div>
  )
}
