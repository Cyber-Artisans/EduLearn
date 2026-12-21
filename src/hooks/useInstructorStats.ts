import { useEffect, useMemo, useState } from 'react'
import { useAuth } from './useAuth'
import { useInstructorCourses } from './useInstructorCourses'
import {
  enrollmentService,
  type InstructorEnrollment,
} from '../services/enrollmentService'
import { reviewService } from '../services/reviewService'
import type { Course } from '../types/course'
import type { Enrollment } from '../types/enrollment'
import type { Review } from '../types/review'

export interface InstructorCourseStat {
  course: Course
  students: number
  enrollments: number
  /**
   * Gross enrollment value: current course price × enrolled students.
   * There is no payment processing yet, so this is not collected revenue.
   */
  grossEnrollmentValue: number
  status: 'published' | 'draft'
}

export interface RecentEnrollment {
  enrollment: Enrollment
  courseTitle: string
  studentName: string
  studentAvatar: string
  at: string
}

export interface InstructorStats {
  courses: Course[]
  courseStats: InstructorCourseStat[]
  publishedCount: number
  draftCount: number
  totalStudents: number
  totalEnrollments: number
  totalGrossEnrollmentValue: number
  /** Weighted by each course's rating count. */
  averageRating: number
  totalReviews: number
  /** Star distribution of the actual reviews on the instructor's courses. */
  ratingBuckets: { star: number; count: number; percent: number }[]
  recentEnrollments: RecentEnrollment[]
  topCourse: InstructorCourseStat | null
  isLoading: boolean
}

const EMPTY_BUCKETS = [5, 4, 3, 2, 1].map((star) => ({
  star,
  count: 0,
  percent: 0,
}))

export function useInstructorStats(): InstructorStats {
  const { user } = useAuth()
  const { courses, isLoading: coursesLoading } = useInstructorCourses()

  const isInstructor = user?.role === 'instructor'
  const [enrollmentState, setEnrollmentState] = useState<{
    items: InstructorEnrollment[]
    loaded: boolean
  }>({ items: [], loaded: false })
  const [reviews, setReviews] = useState<Review[]>([])

  useEffect(() => {
    if (!isInstructor) return
    let cancelled = false
    enrollmentService
      .listForInstructor()
      .then((items) => {
        if (!cancelled) setEnrollmentState({ items, loaded: true })
      })
      .catch(() => {
        if (!cancelled) setEnrollmentState({ items: [], loaded: true })
      })
    return () => {
      cancelled = true
    }
  }, [isInstructor, user?.id])

  // Actual reviews across the instructor's courses, for the star breakdown.
  const courseIdsKey = courses.map((c) => c.id).join(',')
  useEffect(() => {
    if (!isInstructor || courses.length === 0) return
    let cancelled = false
    Promise.allSettled(
      courses.map((c) => reviewService.listForCourse(c.id)),
    ).then((results) => {
      if (cancelled) return
      setReviews(
        results.flatMap((r) =>
          r.status === 'fulfilled' ? r.value.reviews : [],
        ),
      )
    })
    return () => {
      cancelled = true
    }
    // courseIdsKey captures the course set; `courses` identity churns.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInstructor, courseIdsKey])

  const isLoading =
    coursesLoading || (isInstructor && !enrollmentState.loaded)

  return useMemo(() => {
    if (!user) {
      return {
        courses: [],
        courseStats: [],
        publishedCount: 0,
        draftCount: 0,
        totalStudents: 0,
        totalEnrollments: 0,
        totalGrossEnrollmentValue: 0,
        averageRating: 0,
        totalReviews: 0,
        ratingBuckets: EMPTY_BUCKETS,
        recentEnrollments: [],
        topCourse: null,
        isLoading,
      }
    }

    const courseIds = new Set(courses.map((c) => c.id))
    const allEnrollments = enrollmentState.items.filter((e) =>
      courseIds.has(e.courseId),
    )

    const enrollmentsByCourse = new Map<string, Enrollment[]>()
    for (const e of allEnrollments) {
      const list = enrollmentsByCourse.get(e.courseId) ?? []
      list.push(e)
      enrollmentsByCourse.set(e.courseId, list)
    }

    const courseStats: InstructorCourseStat[] = courses.map((course) => {
      const list = enrollmentsByCourse.get(course.id) ?? []
      const uniqueStudents = new Set(list.map((e) => e.userId)).size
      return {
        course,
        students: uniqueStudents,
        enrollments: list.length,
        grossEnrollmentValue: uniqueStudents * course.price,
        status: course.status ?? 'draft',
      }
    })

    const publishedCount = courseStats.filter(
      (c) => c.status === 'published',
    ).length

    const totalStudents = new Set(allEnrollments.map((e) => e.userId)).size
    const totalEnrollments = allEnrollments.length
    const totalGrossEnrollmentValue = courseStats.reduce(
      (s, c) => s + c.grossEnrollmentValue,
      0,
    )

    const totalRatings = courses.reduce((s, c) => s + c.ratingCount, 0)
    const averageRating =
      totalRatings > 0
        ? courses.reduce((s, c) => s + c.rating * c.ratingCount, 0) /
          totalRatings
        : 0

    const ratingBuckets = [5, 4, 3, 2, 1].map((star) => {
      const count = reviews.filter(
        (r) => Math.round(r.rating) === star,
      ).length
      return {
        star,
        count,
        percent: reviews.length ? (count / reviews.length) * 100 : 0,
      }
    })

    const recentEnrollments: RecentEnrollment[] = [...allEnrollments]
      .sort(
        (a, b) =>
          new Date(b.enrolledAt).getTime() - new Date(a.enrolledAt).getTime(),
      )
      .slice(0, 8)
      .map((e) => {
        const course = courses.find((c) => c.id === e.courseId)
        return {
          enrollment: e,
          courseTitle: course?.title ?? 'Unknown course',
          studentName: e.studentName,
          studentAvatar: e.studentAvatar,
          at: e.enrolledAt,
        }
      })

    const topCourse =
      courseStats.length > 0
        ? courseStats.reduce((best, c) =>
            c.students * c.course.rating > best.students * best.course.rating
              ? c
              : best,
          )
        : null

    return {
      courses,
      courseStats,
      publishedCount,
      draftCount: courseStats.length - publishedCount,
      totalStudents,
      totalEnrollments,
      totalGrossEnrollmentValue,
      averageRating,
      totalReviews: reviews.length,
      ratingBuckets,
      recentEnrollments,
      topCourse,
      isLoading,
    }
  }, [user, courses, enrollmentState.items, reviews, isLoading])
}
