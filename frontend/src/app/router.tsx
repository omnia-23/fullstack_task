import { type ReactNode, Suspense, lazy } from 'react'
import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'
import {
  AuthSessionLoader,
  ProtectedRoute,
  PublicOnlyRoute,
} from '../features/auth/components/RouteGuards'
import RouteErrorPage from './RouteErrorPage'

const SigninPage = lazy(() => import('../features/auth/pages/SigninPage'))
const SignupPage = lazy(() => import('../features/auth/pages/SignupPage'))
const DashboardPage = lazy(
  () => import('../features/dashboard/pages/DashboardPage'),
)
const NotFoundPage = lazy(() => import('./NotFoundPage'))

function withRouteSuspense(element: ReactNode) {
  return <Suspense fallback={<AuthSessionLoader />}>{element}</Suspense>
}

export const router = createBrowserRouter([
  {
    element: <Outlet />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        path: '/',
        element: <Navigate to="/dashboard" replace />,
      },
      {
        element: <PublicOnlyRoute />,
        children: [
          {
            path: '/signin',
            element: withRouteSuspense(<SigninPage />),
          },
          {
            path: '/signup',
            element: withRouteSuspense(<SignupPage />),
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: '/dashboard',
            element: withRouteSuspense(<DashboardPage />),
          },
        ],
      },
      {
        path: '*',
        element: withRouteSuspense(<NotFoundPage />),
      },
    ],
  },
])
