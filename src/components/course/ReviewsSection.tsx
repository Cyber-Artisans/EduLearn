import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { FiStar, FiThumbsUp } from 'react-icons/fi'
import { Rating } from '../common/Rating'
import { useAuth } from '../../hooks/useAuth'
import { useEnrollment } from '../../hooks/useEnrollment'
import { reviewService, type CourseReviews } from '../../services/reviewService'
import { ApiRequestError } from '../../services/apiClient'

interface ReviewsSectionProps {
  courseId: string
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function ReviewsSection({ courseId }: ReviewsSectionProps) {
  const { isAuthenticated } = useAuth()
  const { isEnrolled } = useEnrollment()
  const [data, setData] = useState<CourseReviews | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(
    () =>
      reviewService
        .listForCourse(courseId)
        .then((result) => {
          setData(result)
          setError(null)
        })
        .catch((err) => {
          setError(
            err instanceof Error ? err.message : 'Could not load reviews.',
          )
        })
        .finally(() => setIsLoading(false)),
    [courseId],
  )

  useEffect(() => {
    void load()
  }, [load])

  const reviews = data?.reviews ?? []
  const summary = data?.summary ?? { average: 0, count: 0 }
  const buckets = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => Math.round(r.rating) === star).length
    const percent = reviews.length ? (count / reviews.length) * 100 : 0
    return { star, count, percent }
  })

  return (
    <section className="card-edulearn">
      <h2 className="text-2xl font-bold mb-6">Student reviews</h2>

      {isLoading ? (
        <div className="space-y-4" aria-label="Loading reviews">
          <div className="skeleton h-28 w-full" />
          <div className="skeleton h-20 w-full" />
          <div className="skeleton h-20 w-full" />
        </div>
      ) : error ? (
        <div className="text-center py-6">
          <p className="text-sm text-base-content/70">
            Reviews couldn't be loaded. {error}
          </p>
          <button
            type="button"
            className="btn btn-outline btn-sm mt-4"
            onClick={() => {
              setIsLoading(true)
              setError(null)
              void load()
            }}
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          {summary.count > 0 ? (
            <>
              <div className="grid gap-8 md:grid-cols-[200px_1fr] mb-8">
                <div className="flex flex-col items-center justify-center text-center rounded-2xl bg-base-200 p-6">
                  <p className="text-5xl font-extrabold text-primary">
                    {summary.average.toFixed(1)}
                  </p>
                  <div className="mt-2">
                    <Rating value={summary.average} size="md" showValue={false} />
                  </div>
                  <p className="mt-2 text-xs text-base-content/60">
                    {summary.count.toLocaleString()}{' '}
                    {summary.count === 1 ? 'review' : 'reviews'}
                  </p>
                </div>

                <div className="space-y-2">
                  {buckets.map((b) => (
                    <div key={b.star} className="flex items-center gap-3 text-sm">
                      <span className="w-10 text-base-content/70">{b.star} ★</span>
                      <div className="flex-1 h-2 rounded-full bg-base-200 overflow-hidden">
                        <div
                          className="h-full bg-accent transition-all duration-500"
                          style={{ width: `${b.percent}%` }}
                        />
                      </div>
                      <span className="w-10 text-right text-xs text-base-content/60">
                        {Math.round(b.percent)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <ul className="space-y-6">
                {reviews.map((r) => (
                  <li
                    key={r.id}
                    className="border-t border-base-300 pt-6 first:border-0 first:pt-0"
                  >
                    <div className="flex items-start gap-4">
                      <img
                        src={r.userAvatar}
                        alt=""
                        className="h-11 w-11 rounded-full object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <p className="font-semibold text-sm">{r.userName}</p>
                          <span className="text-xs text-base-content/50">
                            {formatDate(r.createdAt)}
                          </span>
                        </div>
                        <div className="mt-1">
                          <Rating value={r.rating} size="sm" showValue={false} />
                        </div>
                        <h3 className="mt-2 font-bold">{r.title}</h3>
                        <p className="mt-1 text-sm text-base-content/70">{r.body}</p>
                        <p className="mt-3 inline-flex items-center gap-2 text-xs text-base-content/60">
                          <FiThumbsUp className="h-3.5 w-3.5" />
                          Helpful ({r.helpfulCount})
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-base-content/60 py-2">
              No reviews yet. Enrolled students can be the first to share how
              this course went.
            </p>
          )}

          {isAuthenticated && isEnrolled(courseId) ? (
            <ReviewForm courseId={courseId} onPosted={() => void load()} />
          ) : isAuthenticated ? (
            <p className="mt-8 border-t border-base-300 pt-6 text-sm text-base-content/60">
              Enroll in this course to write a review.
            </p>
          ) : (
            <p className="mt-8 border-t border-base-300 pt-6 text-sm text-base-content/60">
              <Link
                to={`/login?redirect=/courses/${courseId}`}
                className="link link-primary font-medium"
              >
                Log in
              </Link>{' '}
              and enroll to write a review.
            </p>
          )}
        </>
      )}
    </section>
  )
}

function ReviewForm({
  courseId,
  onPosted,
}: {
  courseId: string
  onPosted: () => void
}) {
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{
    kind: 'success' | 'error'
    text: string
  } | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (rating === 0) {
      setMessage({ kind: 'error', text: 'Pick a star rating first.' })
      return
    }
    setSubmitting(true)
    setMessage(null)
    try {
      await reviewService.upsert(courseId, {
        rating,
        title: title.trim(),
        body: body.trim(),
      })
      setMessage({
        kind: 'success',
        text: 'Thanks — your review is live. Posting again updates it.',
      })
      onPosted()
    } catch (err) {
      const text =
        err instanceof ApiRequestError && err.status === 401
          ? 'Your session expired. Log in again to post your review.'
          : err instanceof ApiRequestError && err.status === 403
            ? 'Only enrolled students can review this course.'
            : err instanceof Error
              ? err.message
              : 'Could not post your review. Please try again.'
      setMessage({ kind: 'error', text })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 border-t border-base-300 pt-6 space-y-4"
    >
      <h3 className="text-lg font-bold">Write a review</h3>

      <div className="flex items-center gap-1" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={rating === star}
            aria-label={`${star} star${star === 1 ? '' : 's'}`}
            className="p-0.5"
            onClick={() => setRating(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
          >
            <FiStar
              className={`h-6 w-6 transition-colors ${
                star <= (hovered || rating)
                  ? 'fill-accent text-accent'
                  : 'text-base-content/30'
              }`}
            />
          </button>
        ))}
        {rating > 0 && (
          <span className="ml-2 text-sm text-base-content/60">{rating} / 5</span>
        )}
      </div>

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Review title"
        required
        maxLength={120}
        className="input input-bordered w-full"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="What did you learn? Who is this course for?"
        required
        rows={4}
        maxLength={2000}
        className="textarea textarea-bordered w-full"
      />

      {message && (
        <p
          role="alert"
          className={`text-sm ${
            message.kind === 'success' ? 'text-success' : 'text-error'
          }`}
        >
          {message.text}
        </p>
      )}

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Posting…' : 'Post review'}
      </button>
    </form>
  )
}
