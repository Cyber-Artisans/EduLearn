import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { FiAlertTriangle } from 'react-icons/fi'
import { AuthCard } from '../../components/auth/AuthCard'
import { AuthInput } from '../../components/auth/AuthInput'
import { AuthSubmitButton } from '../../components/auth/AuthSubmitButton'
import { AuthError, authService } from '../../services/authService'

interface FormErrors {
  password?: string
  confirmPassword?: string
  general?: string
}

export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [linkInvalid, setLinkInvalid] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function validate(): boolean {
    const next: FormErrors = {}
    if (password.length < 6)
      next.password = 'Password must be at least 6 characters.'
    else if (password.length > 72)
      next.password = 'Password must be at most 72 characters.'
    if (confirmPassword !== password)
      next.confirmPassword = 'Passwords do not match.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setErrors({})
    setIsSubmitting(true)
    try {
      await authService.resetPassword(token, password)
      navigate('/login?reset=success', { replace: true })
    } catch (err) {
      if (err instanceof AuthError && err.status === 400 && /reset link/i.test(err.message)) {
        setLinkInvalid(true)
      } else {
        setErrors({
          general:
            err instanceof AuthError
              ? err.message
              : 'Something went wrong. Please try again.',
        })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!token || linkInvalid) {
    return (
      <AuthCard
        title="Reset your password"
        subtitle="This reset link is invalid or has expired."
        footer={
          <Link to="/login" className="link link-primary font-semibold">
            Back to login
          </Link>
        }
      >
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-warning/15 text-warning">
            <FiAlertTriangle className="h-7 w-7" />
          </span>
          <p className="text-sm text-base-content/70">
            Reset links work once and expire after 1 hour.{' '}
            <Link to="/forgot-password" className="link link-primary font-medium">
              Request a new reset link
            </Link>
            .
          </p>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Choose a new password"
      subtitle="Enter a new password for your account."
      footer={
        <Link to="/login" className="link link-primary font-semibold">
          Back to login
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {errors.general && (
          <div role="alert" className="alert alert-error py-3 text-sm">
            {errors.general}
          </div>
        )}
        <AuthInput
          label="New password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <AuthInput
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
        />
        <AuthSubmitButton loading={isSubmitting}>
          Reset password
        </AuthSubmitButton>
      </form>
    </AuthCard>
  )
}
