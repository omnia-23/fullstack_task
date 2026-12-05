import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Loader } from '../../../components/ui/Loader'
import { useAuth } from '../../../hooks/useAuth'

export function AuthSessionLoader() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Loader size="lg" label="Verifying your session..." />
    </main>
  )
}

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <AuthSessionLoader />
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace state={{ from: location }} />
  }

  return <Outlet />
}

export function PublicOnlyRoute() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return <AuthSessionLoader />
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
