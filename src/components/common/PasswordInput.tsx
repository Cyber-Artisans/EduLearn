import {
  forwardRef,
  useState,
  type InputHTMLAttributes,
} from 'react'
import { FiEye, FiEyeOff } from 'react-icons/fi'

type PasswordInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type'
>

/**
 * Password field with an accessible show/hide toggle.
 * Each instance keeps its own visibility state, so confirm-password
 * fields toggle independently. The toggle is type="button" and never
 * submits the surrounding form.
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput({ className = '', ...rest }, ref) {
    const [visible, setVisible] = useState(false)

    return (
      <div className="relative w-full">
        <input
          ref={ref}
          type={visible ? 'text' : 'password'}
          className={`input input-bordered w-full pr-11 ${className}`}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          title={visible ? 'Hide password' : 'Show password'}
          className="btn btn-ghost btn-sm btn-circle absolute right-1 top-1/2 -translate-y-1/2 text-base-content/60 hover:text-base-content focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        >
          {visible ? (
            <FiEyeOff aria-hidden="true" className="h-5 w-5" />
          ) : (
            <FiEye aria-hidden="true" className="h-5 w-5" />
          )}
        </button>
      </div>
    )
  },
)
