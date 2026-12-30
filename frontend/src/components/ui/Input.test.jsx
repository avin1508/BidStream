import { render, screen } from '@testing-library/react'
import { Input } from './Input.jsx'

test('links the label and the hint to the input', () => {
  render(<Input label="Password" hint="At least 8 characters" />)

  const input = screen.getByLabelText('Password')
  expect(input).toHaveAccessibleDescription('At least 8 characters')
  expect(input).toBeValid()
})

test('shows the error in place of the hint', () => {
  render(<Input label="Password" hint="At least 8 characters" error="Too short" />)

  const input = screen.getByLabelText('Password')
  expect(input).toBeInvalid()
  expect(input).toHaveAccessibleDescription('Too short')
  expect(screen.queryByText('At least 8 characters')).not.toBeInTheDocument()
})
