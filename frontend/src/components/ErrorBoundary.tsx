import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from './ui/Button'
import { logError } from '../lib/logger'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, _errorInfo: ErrorInfo): void {
    logError('error-boundary', error)
  }

  private handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
          <section className="max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Application Error
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              An unexpected display error occurred. Reload the page to continue.
            </p>
            <Button
              variant="primary"
              size="md"
              className="mt-6"
              onClick={this.handleReload}
            >
              Reload application
            </Button>
          </section>
        </main>
      )
    }

    return this.props.children
  }
}
