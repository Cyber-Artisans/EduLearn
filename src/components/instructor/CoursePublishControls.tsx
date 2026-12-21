import { useState } from 'react'
import { FiEye, FiEyeOff } from 'react-icons/fi'
import type { Course } from '../../types/course'

export function CourseStatusBadge({ course }: { course: Course }) {
  const published = course.status === 'published'
  return (
    <span
      className={`badge badge-sm font-semibold ${
        published ? 'badge-success' : 'badge-warning'
      }`}
    >
      {published ? 'Published' : 'Draft'}
    </span>
  )
}

interface CoursePublishButtonProps {
  course: Course
  /** Number of lessons currently in the course (publishing requires ≥ 1). */
  lessonCount: number
  onSetStatus: (status: 'draft' | 'published') => Promise<void>
  className?: string
}

/**
 * Publish / unpublish a course, with a confirmation step. Publishing is
 * disabled until the course has at least one lesson (the API enforces this
 * too); unpublishing hides the course publicly but keeps enrolled students'
 * access.
 */
export function CoursePublishButton({
  course,
  lessonCount,
  onSetStatus,
  className = 'btn btn-outline btn-sm',
}: CoursePublishButtonProps) {
  const published = course.status === 'published'
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const publishBlocked = !published && lessonCount === 0

  async function handleConfirm() {
    setBusy(true)
    setError(null)
    try {
      await onSetStatus(published ? 'draft' : 'published')
      setConfirming(false)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not update the course.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className={className}
        disabled={publishBlocked}
        title={
          publishBlocked
            ? 'Add at least one lesson before publishing'
            : undefined
        }
        onClick={() => {
          setError(null)
          setConfirming(true)
        }}
      >
        {published ? <FiEyeOff /> : <FiEye />}
        {published ? 'Unpublish' : 'Publish'}
      </button>

      {confirming && (
        <div
          className="modal modal-open"
          role="dialog"
          aria-modal="true"
          aria-label={published ? 'Confirm unpublish' : 'Confirm publish'}
        >
          <div className="modal-box">
            <h3 className="font-bold text-lg">
              {published ? 'Unpublish course?' : 'Publish course?'}
            </h3>
            <p className="py-3 text-sm text-base-content/70">
              {published ? (
                <>
                  <strong>{course.title}</strong> will be hidden from the
                  public catalog and can no longer be enrolled in. Students
                  who already enrolled keep their access.
                </>
              ) : (
                <>
                  <strong>{course.title}</strong> will appear in the public
                  catalog, where anyone can find and enroll in it.
                </>
              )}
            </p>
            {error && (
              <div role="alert" className="alert alert-error py-3 text-sm">
                {error}
              </div>
            )}
            <div className="modal-action">
              <button
                type="button"
                className="btn btn-ghost"
                disabled={busy}
                onClick={() => setConfirming(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={busy}
                onClick={() => void handleConfirm()}
              >
                {busy && (
                  <span className="loading loading-spinner loading-sm" />
                )}
                {published ? 'Unpublish' : 'Publish'}
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop bg-black/40"
            onClick={() => !busy && setConfirming(false)}
          />
        </div>
      )}
    </>
  )
}
