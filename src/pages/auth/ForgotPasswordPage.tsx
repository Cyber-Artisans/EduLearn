import { Link } from 'react-router-dom'
import { FiMail } from 'react-icons/fi'
import { AuthCard } from '../../components/auth/AuthCard'

/**
 * Password-reset emails are not wired up yet (no email provider), so this
 * page says so plainly instead of pretending a reset link was sent.
 */
export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Reset your password"
      subtitle="Password reset by email isn't available yet."
      footer={
        <Link to="/login" className="link link-primary font-semibold">
          Back to login
        </Link>
      }
    >
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-warning/15 text-warning">
          <FiMail className="h-7 w-7" />
        </span>
        <p className="text-sm text-base-content/70">
          We're still setting up reset emails, so we can't send you a reset
          link right now. If you're locked out of your account,{' '}
          <Link to="/contact" className="link link-primary font-medium">
            contact us
          </Link>{' '}
          and we'll help you get back in. If you can still log in, you can
          change your password from your profile.
        </p>
      </div>
    </AuthCard>
  )
}
