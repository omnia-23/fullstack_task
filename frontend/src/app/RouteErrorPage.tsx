import { useEffect } from 'react'
import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'
import { logError } from '../lib/logger'

function RouteErrorPage() {
  const error = useRouteError()
  const isNotFound = isRouteErrorResponse(error) && error.status === 404

  useEffect(() => {
    logError('router', error)
  }, [error])

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="max-w-md text-center">
        <p className="text-sm font-medium text-slate-500">
          Authentication Assessment
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
          {isNotFound ? 'Page not found' : 'Something went wrong'}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {isNotFound
            ? 'The page you requested could not be found.'
            : 'We could not load this page. Please try again.'}
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          Return to sign in
        </Link>
      </section>
    </main>
  )
}

export default RouteErrorPage
