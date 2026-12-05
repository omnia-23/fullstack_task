import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'
import {
  ProtectedRoute,
  PublicOnlyRoute,
} from '../features/auth/components/RouteGuards'
import SigninPage from '../features/auth/pages/SigninPage'
import SignupPage from '../features/auth/pages/SignupPage'
import DashboardPage from '../features/dashboard/pages/DashboardPage'
import NotFoundPage from './NotFoundPage'
import RouteErrorPage from './RouteErrorPage'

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
            element: <SigninPage />,
          },
          {
            path: '/signup',
            element: <SignupPage />,
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: '/dashboard',
            element: <DashboardPage />,
          },
        ],
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
])
