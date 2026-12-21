import { forwardRef, type InputHTMLAttributes } from 'react'
import { PasswordInput } from '../common/PasswordInput'

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
}

export const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
  function AuthInput(
    { label, error, hint, id, type, className = '', ...rest },
    ref,
  ) {
    const inputId = id ?? `input-${label.toLowerCase().replace(/\s+/g, '-')}`
    const sharedProps = {
      id: inputId,
      'aria-invalid': !!error,
      'aria-describedby': error ? `${inputId}-error` : undefined,
      ...rest,
    }

    return (
      <div className="form-control w-full">
        <label htmlFor={inputId} className="label">
          <span className="label-text font-medium">{label}</span>
        </label>
        {type === 'password' ? (
          <PasswordInput
            ref={ref}
            className={`${error ? 'input-error' : ''} ${className}`}
            {...sharedProps}
          />
        ) : (
          <input
            ref={ref}
            type={type}
            className={`input input-bordered w-full ${
              error ? 'input-error' : ''
            } ${className}`}
            {...sharedProps}
          />
        )}
        {error ? (
          <label className="label" id={`${inputId}-error`}>
            <span className="label-text-alt text-error">{error}</span>
          </label>
        ) : hint ? (
          <label className="label">
            <span className="label-text-alt text-base-content/60">{hint}</span>
          </label>
        ) : null}
      </div>
    )
  },
)
