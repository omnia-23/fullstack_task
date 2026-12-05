import { Eye, EyeOff } from 'lucide-react'
import { forwardRef, useState } from 'react'
import { FormInput, type FormInputProps } from './FormInput'

export type PasswordInputProps = Omit<FormInputProps, 'type' | 'rightSlot'>

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(props, ref) {
    const [isVisible, setIsVisible] = useState(false)

    return (
      <FormInput
        ref={ref}
        type={isVisible ? 'text' : 'password'}
        rightSlot={
          <button
            type="button"
            onClick={() => setIsVisible((prev) => !prev)}
            aria-label={isVisible ? 'Hide password' : 'Show password'}
            aria-pressed={isVisible}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            {isVisible ? (
              <EyeOff aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Eye aria-hidden="true" className="h-4 w-4" />
            )}
          </button>
        }
        {...props}
      />
    )
  },
)
