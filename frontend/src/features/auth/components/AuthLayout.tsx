import { ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'

export interface AuthLayoutProps {
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthLayout({
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10 sm:px-6">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <ShieldCheck aria-hidden="true" className="h-5 w-5" />
          </div>
          <span className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Authentication Assessment
          </span>
        </div>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <header className="mb-6 space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {title}
            </h1>
            <p className="text-sm text-slate-600">{description}</p>
          </header>

          {children}

          {footer ? (
            <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
              {footer}
            </div>
          ) : null}
        </section>

        <p className="text-center text-xs text-slate-500">
          Secured with HttpOnly cookie sessions
        </p>
      </div>
    </main>
  )
}
