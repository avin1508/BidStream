import { useDispatch } from 'react-redux'
import { Link } from 'react-router'
import { addToast } from '../toasts/index.js'
import { AuthCard } from './AuthCard.jsx'
import { SignupForm } from './SignupForm.jsx'

export function SignupPage() {
  const dispatch = useDispatch()

  // UI phase only: the API step replaces this with the real request.
  const handleSubmit = () => {
    dispatch(
      addToast({ id: crypto.randomUUID(), message: 'Form is valid. Signup is not connected yet.' }),
    )
  }

  return (
    <AuthCard
      title="Create your account"
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="text-accent hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <SignupForm onSubmit={handleSubmit} />
    </AuthCard>
  )
}
