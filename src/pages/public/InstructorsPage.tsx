import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiSearch, FiStar, FiUsers, FiVideo } from 'react-icons/fi'
import { Container } from '../../components/common/Container'
import { Avatar } from '../../components/common/Avatar'
import { EmptyState } from '../../components/common/EmptyState'
import { useCatalog } from '../../hooks/useCatalog'
import type { Instructor } from '../../types/instructor'

function InstructorGridCard({ instructor }: { instructor: Instructor }) {
  return (
    <article className="card-edulearn flex flex-col items-center p-6 text-center">
      <Link to={`/instructors/${instructor.id}`} aria-label={instructor.name}>
        <Avatar
          name={instructor.name}
          src={instructor.avatar}
          className="h-20 w-20 rounded-2xl"
          textClassName="text-2xl"
        />
      </Link>
      <h2 className="mt-4 text-lg font-bold leading-snug">
        <Link
          to={`/instructors/${instructor.id}`}
          className="hover:text-primary transition-colors"
        >
          {instructor.name}
        </Link>
      </h2>
      <p className="mt-1 text-sm text-base-content/60">{instructor.headline}</p>

      {instructor.bio && (
        <p className="mt-3 text-sm text-base-content/70 line-clamp-3">
          {instructor.bio}
        </p>
      )}

      <div className="mt-auto flex flex-wrap justify-center gap-x-4 gap-y-1 pt-5 text-xs text-base-content/60">
        <span className="flex items-center gap-1">
          <FiVideo className="h-3.5 w-3.5" />
          {instructor.courseCount}{' '}
          {instructor.courseCount === 1 ? 'course' : 'courses'}
        </span>
        <span className="flex items-center gap-1">
          <FiUsers className="h-3.5 w-3.5" />
          {instructor.studentCount.toLocaleString()} students
        </span>
        {instructor.ratingCount ? (
          <span className="flex items-center gap-1">
            <FiStar className="h-3.5 w-3.5 text-accent" />
            {instructor.rating.toFixed(1)} ({instructor.ratingCount})
          </span>
        ) : null}
      </div>
    </article>
  )
}

function InstructorGridSkeleton() {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      aria-label="Loading instructors"
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="card-edulearn flex flex-col items-center p-6">
          <div className="skeleton h-20 w-20 rounded-2xl" />
          <div className="skeleton mt-4 h-5 w-32" />
          <div className="skeleton mt-2 h-4 w-24" />
          <div className="skeleton mt-4 h-4 w-full" />
          <div className="skeleton mt-2 h-4 w-3/4" />
        </div>
      ))}
    </div>
  )
}

export default function InstructorsPage() {
  const { instructors, status } = useCatalog()
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const filtered = instructors.filter(
    (i) =>
      !q ||
      i.name.toLowerCase().includes(q) ||
      i.headline.toLowerCase().includes(q),
  )

  return (
    <div className="bg-base-100 min-h-screen">
      <Container className="py-10 md:py-14">
        <header className="mb-10">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
            Meet our instructors
          </h1>
          <p className="mt-2 text-base-content/60">
            {instructors.length}{' '}
            {instructors.length === 1 ? 'instructor' : 'instructors'} with
            published courses on EduLearn
          </p>
        </header>

        {q && status !== 'loading' && (
          <p className="mb-4 text-sm text-base-content/60" aria-live="polite">
            {filtered.length}{' '}
            {filtered.length === 1 ? 'instructor' : 'instructors'} found
          </p>
        )}

        <div className="mb-10 max-w-md">
          <label className="relative block">
            <span className="sr-only">Search instructors</span>
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-base-content/40" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search instructors…"
              className="input input-bordered w-full pl-9"
            />
          </label>
        </div>

        {status === 'loading' ? (
          <InstructorGridSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={FiUsers}
            title={q ? 'No instructors found' : 'No instructors yet'}
            description={
              q
                ? 'Try a different search term.'
                : 'Instructors appear here once they publish their first course.'
            }
            action={
              q ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setQuery('')}
                >
                  Clear search
                </button>
              ) : (
                <Link to="/courses" className="btn btn-primary">
                  Explore courses
                </Link>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filtered.map((instructor) => (
              <InstructorGridCard key={instructor.id} instructor={instructor} />
            ))}
          </div>
        )}
      </Container>
    </div>
  )
}
