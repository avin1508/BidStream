import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '../../components/ui/Button.jsx'
import { Input } from '../../components/ui/Input.jsx'
import { signupSchema } from './authSchemas.js'

export function SignupForm({ onSubmit }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '' },
  })

  const submit = async (values) => {
    try {
      await onSubmit(values)
    } catch (error) {
      const field = error.code === 'EMAIL_TAKEN' ? 'email' : 'root'
      setError(field, { message: error.message })
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="mt-6 space-y-4">
      {errors.root && (
        <p role="alert" className="rounded-lg border border-danger p-3 text-sm">
          {errors.root.message}
        </p>
      )}
      <Input label="Name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters"
        error={errors.password?.message}
        {...register('password')}
      />
      <Button
        type="submit"
        loading={isSubmitting}
        loadingText="Creating account…"
        className="w-full"
      >
        Create account
      </Button>
    </form>
  )
}
