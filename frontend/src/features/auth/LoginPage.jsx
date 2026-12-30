import { useDispatch } from 'react-redux'
import { Link } from 'react-router'
import { addToast } from '../toasts/index.js'
import { AuthCard } from './AuthCard.jsx'
import { LoginForm } from './LoginForm.jsx'

export function LoginPage() {
  const dispatch = useDispatch()

  // UI phase only: the API step replaces this with the real request.
  const handleSubmit = () => {
    dispatch(
      addToast({ id: crypto.randomUUID(), message: 'Form is valid. Login is not connected yet.' }),
    )
  }

  return (
    <AuthCard
      title="Log in"
      footer={
        <>
          New to BidStream?{' '}
          <Link to="/signup" className="text-accent hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm onSubmit={handleSubmit} />
    </AuthCard>
  )
}
