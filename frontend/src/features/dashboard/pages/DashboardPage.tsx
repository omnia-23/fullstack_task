import { Calendar, LogOut, Mail, ShieldCheck, User as UserIcon } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { useAuth } from '../../../hooks/useAuth'
import { getUserFacingError } from '../../../lib/error-handling'

function formatMemberSince(isoDate: string): string {
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) {
    return 'Active'
  }

  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function DashboardPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState<string | null>(null)

  if (!user) {
    return null
  }

  const handleLogout = async () => {
    setLogoutError(null)
    setIsLoggingOut(true)

    try {
      await logout()
      navigate('/signin', { replace: true })
    } catch (error: unknown) {
      setLogoutError(getUserFacingError(error, 'general'))
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
              <ShieldCheck aria-hidden="true" className="h-4 w-4" />
            </div>
            <span className="truncate text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
              Authentication Assessment
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <span className="hidden text-sm text-slate-600 sm:inline">
              {user.email}
            </span>
            <Button
              variant="secondary"
              size="md"
              isLoading={isLoggingOut}
              loadingText="Signing out..."
              onClick={() => {
                void handleLogout()
              }}
            >
              <LogOut aria-hidden="true" className="h-4 w-4" />
              <span>Log out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="space-y-6">
          {logoutError ? <Alert variant="error">{logoutError}</Alert> : null}

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              Authenticated Session
            </div>

            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Welcome to the application.
            </h1>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              You are signed in as{' '}
              <span className="font-medium text-slate-900">{user.name}</span>.
              Your session is protected with an HttpOnly cookie.
            </p>
          </section>

          <section
            aria-labelledby="profile-heading"
            className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8"
          >
            <h2
              id="profile-heading"
              className="text-base font-semibold text-slate-900"
            >
              Account Profile
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Details retrieved from your authenticated session.
            </p>

            <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
                <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-500">
                  <UserIcon aria-hidden="true" className="h-3.5 w-3.5" />
                  Full Name
                </dt>
                <dd className="mt-2 truncate text-sm font-medium text-slate-900">
                  {user.name}
                </dd>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
                <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-500">
                  <Mail aria-hidden="true" className="h-3.5 w-3.5" />
                  Email Address
                </dt>
                <dd className="mt-2 truncate text-sm font-medium text-slate-900">
                  {user.email}
                </dd>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
                <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-500">
                  <Calendar aria-hidden="true" className="h-3.5 w-3.5" />
                  Member Since
                </dt>
                <dd className="mt-2 text-sm font-medium text-slate-900">
                  {formatMemberSince(user.createdAt)}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </main>
    </div>
  )
}

export default DashboardPage
