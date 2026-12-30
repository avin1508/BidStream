import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '../../components/ui/Button.jsx'
import { Input } from '../../components/ui/Input.jsx'
import { loginSchema } from './authSchemas.js'

export function LoginForm({ onSubmit }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const submit = async (values) => {
    try {
      await onSubmit(values)
    } catch (error) {
      setError('root', { message: error.message })
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="mt-6 space-y-4">
      {errors.root && (
        <p role="alert" className="rounded-lg border border-danger p-3 text-sm">
          {errors.root.message}
        </p>
      )}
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
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" loading={isSubmitting} loadingText="Logging in…" className="w-full">
        Log in
      </Button>
    </form>
  )
}
