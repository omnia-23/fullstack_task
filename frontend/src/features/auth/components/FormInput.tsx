import { type InputHTMLAttributes, type ReactNode, forwardRef, useId } from 'react'
import { Input } from '../../../components/ui/Input'

export interface FormInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  id?: string
  label: string
  error?: string
  hint?: string
  leftIcon?: ReactNode
  rightSlot?: ReactNode
}

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  function FormInput(
    { id, label, error, hint, leftIcon, rightSlot, className = '', ...props },
    ref,
  ) {
    const generatedId = useId()
    const inputId = id ?? generatedId
    const hintId = `${inputId}-hint`
    const errorId = `${inputId}-error`

    const describedBy =
      [error ? errorId : null, hint && !error ? hintId : null]
        .filter(Boolean)
        .join(' ') || undefined

    return (
      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-700"
        >
          {label}
        </label>

        <Input
          ref={ref}
          id={inputId}
          hasError={Boolean(error)}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          leftIcon={leftIcon}
          rightSlot={rightSlot}
          className={className}
          {...props}
        />

        {error ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-red-600">
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-xs text-slate-500">
            {hint}
          </p>
        ) : null}
      </div>
    )
  },
)
