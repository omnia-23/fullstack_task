import { Loader2 } from 'lucide-react'

type LoaderSize = 'sm' | 'md' | 'lg'

export interface LoaderProps {
  size?: LoaderSize
  label?: string
  className?: string
}

const SIZE_CLASSES: Record<LoaderSize, string> = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-7 w-7',
}

export function Loader({ size = 'md', label, className = '' }: LoaderProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2 ${className}`.trim()}
    >
      <Loader2
        aria-hidden="true"
        className={`animate-spin ${SIZE_CLASSES[size]}`}
      />
      {label ? (
        <span className="text-sm text-slate-600">{label}</span>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </span>
  )
}
