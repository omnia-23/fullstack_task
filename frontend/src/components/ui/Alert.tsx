import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import type { ReactNode } from 'react'

type AlertVariant = 'error' | 'info' | 'success'

export interface AlertProps {
  variant?: AlertVariant
  children: ReactNode
  className?: string
}

const VARIANT_STYLES: Record<
  AlertVariant,
  { container: string; icon: typeof AlertCircle }
> = {
  error: {
    container: 'border-red-200 bg-red-50 text-red-800',
    icon: AlertCircle,
  },
  info: {
    container: 'border-slate-200 bg-slate-50 text-slate-700',
    icon: Info,
  },
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    icon: CheckCircle2,
  },
}

export function Alert({
  variant = 'error',
  children,
  className = '',
}: AlertProps) {
  const { container, icon: Icon } = VARIANT_STYLES[variant]

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm ${container} ${className}`.trim()}
    >
      <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="leading-snug">{children}</div>
    </div>
  )
}
