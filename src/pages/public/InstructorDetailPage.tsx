import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  FiArrowLeft,
  FiExternalLink,
  FiStar,
  FiUsers,
  FiVideo,
} from 'react-icons/fi'
import { Container } from '../../components/common/Container'
import { Avatar } from '../../components/common/Avatar'
import { EmptyState } from '../../components/common/EmptyState'
import { CourseCard } from '../../components/course/CourseCard'
import { catalogService } from '../../services/catalogService'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import type { Course } from '../../types/course'
import type { Instructor } from '../../types/instructor'

interface Loaded {
  id: string
  instructor: Instructor
  courses: Course[]
}

export default function InstructorDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [failedId, setFailedId] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    catalogService
      .getInstructor(id)
      .then(({ instructor, courses }) => {
        if (!cancelled) setLoaded({ id, instructor, courses })
      })
      .catch(() => {
        if (!cancelled) setFailedId(id)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  const current = loaded && loaded.id === id ? loaded : null
  useDocumentTitle(current ? current.instructor.name : 'Instructor')

  if (!current && failedId !== id) {
    return (
      <div className="bg-base-100 min-h-screen">
        <Container className="py-10 md:py-14" >
          <div className="flex flex-col items-center" aria-label="Loading instructor">
            <div className="skeleton h-28 w-28 rounded-3xl" />
            <div className="skeleton mt-5 h-8 w-56" />
            <div className="skeleton mt-3 h-5 w-40" />
            <div className="skeleton mt-6 h-4 w-full max-w-xl" />
            <div className="skeleton mt-2 h-4 w-2/3 max-w-xl" />
          </div>
        </Container>
      </div>
    )
  }

  if (!current) {
    return (
      <div className="bg-base-100 min-h-screen">
        <Container className="py-10 md:py-14">
          <EmptyState
            icon={FiUsers}
            title="Instructor not found"
            description="This instructor doesn't exist, or hasn't published a course yet."
            action={
              <Link to="/instructors" className="btn btn-primary">
                Browse instructors
              </Link>
            }
          />
        </Container>
      </div>
    )
  }

  const { instructor, courses } = current

  return (
    <div className="bg-base-100 min-h-screen">
      <Container className="py-10 md:py-14">
        <Link to="/instructors" className="btn btn-ghost btn-sm gap-2">
          <FiArrowLeft /> All instructors
        </Link>

        <header className="mt-6 flex flex-col items-center text-center">
          <Avatar
            name={instructor.name}
            src={instructor.avatar}
            className="h-28 w-28 rounded-3xl"
            textClassName="text-4xl"
          />
          <h1 className="mt-5 text-3xl md:text-4xl font-extrabold tracking-tight">
            {instructor.name}
          </h1>
          <p className="mt-1 text-base-content/60">{instructor.headline}</p>

          <div className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-base-content/70">
            <span className="flex items-center gap-1.5">
              <FiVideo /> {instructor.courseCount}{' '}
              {instructor.courseCount === 1 ? 'course' : 'courses'}
            </span>
            <span className="flex items-center gap-1.5">
              <FiUsers /> {instructor.studentCount.toLocaleString()} students
            </span>
            {instructor.ratingCount ? (
              <span className="flex items-center gap-1.5">
                <FiStar className="text-accent" />
                {instructor.rating.toFixed(1)} average rating (
                {instructor.ratingCount}{' '}
                {instructor.ratingCount === 1 ? 'review' : 'reviews'})
              </span>
            ) : null}
          </div>

          {instructor.bio && (
            <p className="mx-auto mt-6 max-w-2xl text-base-content/80">
              {instructor.bio}
            </p>
          )}

          {instructor.socials && instructor.socials.length > 0 && (
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {instructor.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm gap-1.5"
                >
                  {s.label} <FiExternalLink className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          )}
        </header>

        <section className="mt-14">
          <h2 className="text-2xl font-bold">
            Courses by {instructor.name.split(' ')[0]}
          </h2>
          {courses.length === 0 ? (
            <EmptyState
              icon={FiVideo}
              title="No published courses yet"
              description="Published courses by this instructor will appear here."
            />
          ) : (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </section>
      </Container>
    </div>
  )
}
