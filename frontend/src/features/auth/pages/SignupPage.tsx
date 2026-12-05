import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Lock, Mail, User } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { useAuth } from '../../../hooks/useAuth'
import { getUserFacingError } from '../../../lib/error-handling'
import { AuthLayout } from '../components/AuthLayout'
import { FormInput } from '../components/FormInput'
import { PasswordInput } from '../components/PasswordInput'
import {
  PASSWORD_REQUIREMENTS,
  type SignupFormValues,
  signupSchema,
} from '../schemas/auth.schema'

function SignupPage() {
  const navigate = useNavigate()
  const { signup } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  const passwordValue = useWatch({ control, name: 'password' }) ?? ''

  const onSubmit = async (values: SignupFormValues) => {
    setServerError(null)
    try {
      await signup({
        name: values.name,
        email: values.email,
        password: values.password,
      })
      navigate('/dashboard', { replace: true })
    } catch (error: unknown) {
      setServerError(getUserFacingError(error, 'signup'))
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      description="Enter your details below to get started."
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/signin"
            className="font-medium text-slate-900 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
          >
            Sign in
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
        {serverError ? <Alert variant="error">{serverError}</Alert> : null}

        <FormInput
          label="Full name"
          type="text"
          placeholder="Ada Lovelace"
          autoComplete="name"
          leftIcon={<User className="h-4 w-4" />}
          error={errors.name?.message}
          disabled={isSubmitting}
          {...register('name')}
        />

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

        <div className="space-y-2.5">
          <PasswordInput
            label="Password"
            placeholder="Create a strong password"
            autoComplete="new-password"
            leftIcon={<Lock className="h-4 w-4" />}
            error={errors.password?.message}
            disabled={isSubmitting}
            {...register('password')}
          />

          <ul
            aria-label="Password requirements"
            className="grid grid-cols-1 gap-1.5 rounded-lg bg-slate-50 px-3 py-2.5 text-xs sm:grid-cols-2"
          >
            {PASSWORD_REQUIREMENTS.map((requirement) => {
              const met = requirement.test(passwordValue)
              return (
                <li
                  key={requirement.id}
                  className={`flex items-center gap-1.5 ${
                    met ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  <Check
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 shrink-0 ${
                      met ? 'text-emerald-600' : 'text-slate-300'
                    }`}
                  />
                  <span>{requirement.label}</span>
                </li>
              )
            })}
          </ul>
        </div>

        <PasswordInput
          label="Confirm password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.confirmPassword?.message}
          disabled={isSubmitting}
          {...register('confirmPassword')}
        />

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
          loadingText="Creating account..."
          className="mt-2"
        >
          Create account
        </Button>
      </form>
    </AuthLayout>
  )
}

export default SignupPage
