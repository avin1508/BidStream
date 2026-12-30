import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginForm } from './LoginForm.jsx'
import { SignupForm } from './SignupForm.jsx'

async function fillSignup({ name = 'Rahul', email = 'rahul@example.com', password = 'secret123' }) {
  await userEvent.type(screen.getByLabelText('Name'), name)
  await userEvent.type(screen.getByLabelText('Email'), email)
  await userEvent.type(screen.getByLabelText('Password'), password)
  await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
}

test('login shows field errors and does not submit an empty form', async () => {
  const onSubmit = vi.fn()
  render(<LoginForm onSubmit={onSubmit} />)

  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument()
  expect(screen.getByText('Enter your password')).toBeInTheDocument()
  expect(onSubmit).not.toHaveBeenCalled()
})

test('login submits a cleaned email and shows a rejected login above the form', async () => {
  const onSubmit = vi.fn().mockRejectedValue(new Error('Wrong email or password'))
  render(<LoginForm onSubmit={onSubmit} />)

  await userEvent.type(screen.getByLabelText('Email'), 'Rahul@Example.com')
  await userEvent.type(screen.getByLabelText('Password'), 'secret123')
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password')
  expect(onSubmit).toHaveBeenCalledWith({ email: 'rahul@example.com', password: 'secret123' })
})

test('login locks the button while submitting', async () => {
  render(<LoginForm onSubmit={() => new Promise(() => {})} />)

  await userEvent.type(screen.getByLabelText('Email'), 'rahul@example.com')
  await userEvent.type(screen.getByLabelText('Password'), 'secret123')
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByRole('button', { name: 'Logging in…' })).toBeDisabled()
})

test('signup rejects a short password', async () => {
  const onSubmit = vi.fn()
  render(<SignupForm onSubmit={onSubmit} />)

  await fillSignup({ password: 'short' })

  expect(await screen.findByText('Use at least 8 characters')).toBeInTheDocument()
  expect(onSubmit).not.toHaveBeenCalled()
})

test('signup shows a taken email under the email field', async () => {
  const error = Object.assign(new Error('This email is already registered'), {
    code: 'EMAIL_TAKEN',
  })
  render(<SignupForm onSubmit={vi.fn().mockRejectedValue(error)} />)

  await fillSignup({})

  expect(await screen.findByText('This email is already registered')).toBeInTheDocument()
  expect(screen.getByLabelText('Email')).toBeInvalid()
})
