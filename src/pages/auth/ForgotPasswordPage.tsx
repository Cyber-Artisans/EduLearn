import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { FiMail } from 'react-icons/fi'
import { AuthCard } from '../../components/auth/AuthCard'
import { AuthInput } from '../../components/auth/AuthInput'
import { AuthSubmitButton } from '../../components/auth/AuthSubmitButton'
import { AuthError, authService } from '../../services/authService'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [generalError, setGeneralError] = useState<string | undefined>()
  const [sentMessage, setSentMessage] = useState<string | undefined>()
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!email.trim()) {
      setError('Email is required.')
      return
    }
    if (!EMAIL_RE.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    setError(undefined)
    setGeneralError(undefined)
    setIsSubmitting(true)
    try {
      setSentMessage(await authService.forgotPassword(email))
    } catch (err) {
      setGeneralError(
        err instanceof AuthError
          ? err.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Reset your password"
      subtitle="Enter your account email and we'll send you a reset link."
      footer={
        <Link to="/login" className="link link-primary font-semibold">
          Back to login
        </Link>
      }
    >
      {sentMessage ? (
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success">
            <FiMail className="h-7 w-7" />
          </span>
          <p className="text-sm text-base-content/70">{sentMessage}</p>
          <p className="text-sm text-base-content/70">
            The link expires in 1 hour. Check your spam folder if it doesn't
            arrive in a few minutes.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {generalError && (
            <div role="alert" className="alert alert-error py-3 text-sm">
              {generalError}
            </div>
          )}
          <AuthInput
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
          <AuthSubmitButton loading={isSubmitting}>
            Send reset link
          </AuthSubmitButton>
        </form>
      )}
    </AuthCard>
  )
}
