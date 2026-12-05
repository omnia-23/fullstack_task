import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

function NotFoundPage() {
  const { isAuthenticated } = useAuth()
  const targetPath = isAuthenticated ? '/dashboard' : '/signin'
  const targetLabel = isAuthenticated ? 'Go to dashboard' : 'Return to sign in'

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <section className="max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          404
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you requested does not exist or has moved.
        </p>
        <Link
          to={targetPath}
          className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
        >
          {targetLabel}
        </Link>
      </section>
    </main>
  )
}

export default NotFoundPage
