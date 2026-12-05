import { type InputHTMLAttributes, type ReactNode, forwardRef } from 'react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean
  leftIcon?: ReactNode
  rightSlot?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { hasError = false, leftIcon, rightSlot, className = '', ...props },
  ref,
) {
  return (
    <div className="relative flex items-center">
      {leftIcon ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3 flex items-center text-slate-400"
        >
          {leftIcon}
        </span>
      ) : null}

      <input
        ref={ref}
        className={[
          'h-10 w-full rounded-lg border bg-white text-sm text-slate-900 placeholder:text-slate-400',
          'transition-colors focus:outline-none focus:ring-2',
          'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
          leftIcon ? 'pl-9' : 'px-3.5',
          rightSlot ? 'pr-10' : leftIcon ? 'pr-3.5' : '',
          hasError
            ? 'border-red-500 focus:border-red-600 focus:ring-red-500/15'
            : 'border-slate-300 focus:border-slate-900 focus:ring-slate-900/10',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      />

      {rightSlot ? (
        <div className="absolute right-2 flex items-center">{rightSlot}</div>
      ) : null}
    </div>
  )
})
