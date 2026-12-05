import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, Mail } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { useAuth } from '../../../hooks/useAuth'
import { getUserFacingError } from '../../../lib/error-handling'
import { AuthLayout } from '../components/AuthLayout'
import { FormInput } from '../components/FormInput'
import { PasswordInput } from '../components/PasswordInput'
import { type SigninFormValues, signinSchema } from '../schemas/auth.schema'

function getRedirectTarget(state: unknown): string {
  if (
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    typeof state.from === 'object' &&
    state.from !== null &&
    'pathname' in state.from &&
    typeof state.from.pathname === 'string' &&
    state.from.pathname.startsWith('/') &&
    state.from.pathname !== '/signin' &&
    state.from.pathname !== '/signup'
  ) {
    return state.from.pathname
  }

  return '/dashboard'
}

function SigninPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signin, sessionError, clearSessionError } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SigninFormValues>({
    resolver: zodResolver(signinSchema),
    mode: 'onTouched',
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = async (values: SigninFormValues) => {
    setServerError(null)
    clearSessionError()
    try {
      await signin({
        email: values.email,
        password: values.password,
      })
      navigate(getRedirectTarget(location.state), { replace: true })
    } catch (error: unknown) {
      setServerError(getUserFacingError(error, 'signin'))
    }
  }

  const displayedError = serverError ?? sessionError

  return (
    <AuthLayout
      title="Sign in to your account"
      description="Welcome back. Enter your email and password to continue."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link
            to="/signup"
            className="font-medium text-slate-900 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event)
        }}
        noValidate
        className="space-y-4"
      >
        {displayedError ? <Alert variant="error">{displayedError}</Alert> : null}

        <FormInput
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          disabled={isSubmitting}
          {...register('email')}
        />

        <PasswordInput
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password?.message}
          disabled={isSubmitting}
          {...register('password')}
        />

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
          loadingText="Signing in..."
          className="mt-2"
        >
          Sign in
        </Button>
      </form>
    </AuthLayout>
  )
}

export default SigninPage
