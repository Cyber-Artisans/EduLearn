import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiAlertCircle, FiCheckCircle } from 'react-icons/fi'
import { Container } from '../../components/common/Container'
import { EmptyState } from '../../components/common/EmptyState'
import {
  certificateService,
  type VerifiedCertificate,
} from '../../services/certificateService'

interface Result {
  code: string
  certificate: VerifiedCertificate | null
  error: string | null
}

export default function VerifyCertificatePage() {
  const { code } = useParams<{ code: string }>()
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    if (!code) return
    let cancelled = false
    certificateService
      .verify(code)
      .then((certificate) => {
        if (!cancelled) setResult({ code, certificate, error: null })
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({
            code,
            certificate: null,
            error:
              err instanceof Error
                ? err.message
                : 'We could not check this certificate right now.',
          })
        }
      })
    return () => {
      cancelled = true
    }
  }, [code])

  const current = result && result.code === code ? result : null

  if (!current) {
    return (
      <Container className="py-24">
        <div className="flex justify-center">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      </Container>
    )
  }

  if (!current.certificate) {
    return (
      <Container className="py-16">
        <EmptyState
          icon={FiAlertCircle}
          title="Certificate not found"
          description={current.error ?? 'No certificate was found with that code.'}
          action={
            <Link to="/" className="btn btn-primary">
              Go to EduLearn
            </Link>
          }
        />
      </Container>
    )
  }

  const { certificate } = current
  const issued = new Date(certificate.issuedAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <Container className="py-16 max-w-2xl">
      <div className="rounded-3xl border-2 border-success/40 bg-success/5 p-8 text-center">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-success text-success-content">
          <FiCheckCircle className="h-8 w-8" />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight">
          Valid certificate
        </h1>
        <p className="mt-2 text-base-content/70">
          This certificate was issued by EduLearn.
        </p>

        <dl className="mt-8 space-y-4 text-left">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-base-content/50">
              Awarded to
            </dt>
            <dd className="text-lg font-semibold">{certificate.studentName}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-base-content/50">
              For completing
            </dt>
            <dd className="text-lg font-semibold">{certificate.courseName}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-base-content/50">
              Instructor
            </dt>
            <dd className="font-medium">{certificate.instructorName}</dd>
          </div>
          <div className="flex flex-wrap gap-x-10 gap-y-4">
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-base-content/50">
                Issued
              </dt>
              <dd className="font-medium">{issued}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-base-content/50">
                Certificate ID
              </dt>
              <dd className="font-mono font-medium">{certificate.certificateCode}</dd>
            </div>
          </div>
        </dl>
      </div>
    </Container>
  )
}
