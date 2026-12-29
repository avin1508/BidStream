import { nanoid } from '@reduxjs/toolkit'
import { useDispatch } from 'react-redux'
import { Button } from '../../components/ui/Button.jsx'
import { addToast } from '../toasts/index.js'

export function HomePage() {
  const dispatch = useDispatch()

  return (
    <>
      <h1 className="text-2xl font-bold">Home</h1>

      {/* Temporary: remove when the auction lists are added */}
      <Button
        className="mt-4"
        onClick={() => dispatch(addToast({ id: nanoid(), message: 'You have been outbid' }))}
      >
        Show toast
      </Button>
    </>
  )
}
