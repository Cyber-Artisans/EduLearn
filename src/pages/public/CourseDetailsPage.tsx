import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiAlertCircle } from 'react-icons/fi'
import { Container } from '../../components/common/Container'
import { EmptyState } from '../../components/common/EmptyState'
import { CourseHero } from '../../components/course/CourseHero'
import { WhatYouLearn } from '../../components/course/WhatYouLearn'
import { Requirements } from '../../components/course/Requirements'
import { CurriculumAccordion } from '../../components/course/CurriculumAccordion'
import { InstructorCard } from '../../components/course/InstructorCard'
import { ReviewsSection } from '../../components/course/ReviewsSection'
import { EnrollmentCard } from '../../components/course/EnrollmentCard'
import { useCatalog } from '../../hooks/useCatalog'
import { useCourse } from '../../hooks/useCourse'
import { useCourseModules } from '../../hooks/useCourseModules'
import type { Instructor } from '../../types/instructor'
import type { ReviewSummary } from '../../types/review'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { formatCourseDuration } from '../../utils/duration'

export default function CourseDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const { getInstructor } = useCatalog()
  const { course, isLoading } = useCourse(id)
  const { modules, isLoading: modulesLoading } = useCourseModules(course?.id)
  // Fresh review aggregate for the hero header, keyed by course so a stale
  // summary never leaks onto the next course page.
  const [reviewSummary, setReviewSummary] = useState<{
    courseId: string
    summary: ReviewSummary
  } | null>(null)
  const handleSummaryChange = useCallback(
    (summary: ReviewSummary) => {
      if (course) setReviewSummary({ courseId: course.id, summary })
    },
    [course],
  )

  useDocumentTitle(
    course ? course.title : isLoading ? 'Course' : 'Course not found',
  )

  if (isLoading) {
    return (
      <Container className="py-24">
        <div className="flex justify-center">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      </Container>
    )
  }

  if (!course) {
    return (
      <Container className="py-16">
        <EmptyState
          icon={FiAlertCircle}
          title="Course not found"
          description="The course you're looking for doesn't exist or has been removed."
          action={
            <Link to="/courses" className="btn btn-primary">
              Browse all courses
            </Link>
          }
        />
      </Container>
    )
  }

  // Instructors only appear in the catalog once they have a published course.
  const instructor: Instructor = getInstructor(course.instructorId) ?? {
    id: course.instructorId,
    name: course.instructorName,
    avatar: '',
    headline: 'Instructor',
    bio: '',
    courseCount: 0,
    studentCount: 0,
    rating: 0,
  }

  // Use what the instructor wrote; fall back to generic bullets if they left it empty.
  const outcomes =
    course.outcomes && course.outcomes.length > 0
      ? course.outcomes
      : [
          `Build real projects with ${course.tags[0] ?? course.title}`,
          `Understand core ${course.categoryName.toLowerCase()} concepts deeply`,
          'Write clean, production-ready code',
          'Debug and troubleshoot common issues',
          'Apply best practices from industry professionals',
          `Complete a portfolio-ready final project in ${formatCourseDuration(course.durationHours)}`,
        ]

  const requirements =
    course.requirements && course.requirements.length > 0
      ? course.requirements
      : [
          'A computer with internet access',
          'No prior experience required (beginners welcome)',
          'Willingness to learn and practice',
          'Basic familiarity with using a code editor is helpful',
        ]

  return (
    <>
      <CourseHero
        course={course}
        ratingOverride={
          reviewSummary?.courseId === course.id ? reviewSummary.summary : null
        }
      />

      <Container className="py-10 md:py-14">
        <div className="grid lg:grid-cols-[1fr_360px] gap-10">
          <div className="space-y-6 min-w-0">
            <WhatYouLearn outcomes={outcomes} />
            <CurriculumAccordion modules={modules} isLoading={modulesLoading} />
            <Requirements requirements={requirements} />
            <InstructorCard instructor={instructor} />
            <ReviewsSection
              courseId={course.id}
              onSummaryChange={handleSummaryChange}
            />
          </div>

          <div className="sticky top-24">
            <EnrollmentCard course={course} />
          </div>
        </div>
      </Container>
    </>
  )
}
