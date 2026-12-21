import { useMemo } from 'react'
import { useEnrollment } from './useEnrollment'
import { useCertificate } from './useCertificate'
import { computeCourseProgress } from '../utils/courseProgress'
import { useCatalog } from './useCatalog'
import type { Course } from '../types/course'
import type { Enrollment } from '../types/enrollment'

export interface EnrolledCourse {
  course: Course
  enrollment: Enrollment
  percent: number
  nextLessonId: string | null
  isComplete: boolean
  completedMinutes: number
}

export interface DashboardStats {
  enrolledCount: number
  completedCount: number
  inProgressCount: number
  totalLearningMinutes: number
  certificatesCount: number
  enrolled: EnrolledCourse[]
  inProgress: EnrolledCourse[]
  completed: EnrolledCourse[]
}

export function useDashboardStats(): DashboardStats {
  const { enrollments } = useEnrollment()
  const { certificates } = useCertificate()
  const { getCourse } = useCatalog()

  return useMemo(() => {
    const items: EnrolledCourse[] = []

    for (const enrollment of enrollments) {
      const course = getCourse(enrollment.courseId)
      if (!course) continue

      const progress = computeCourseProgress(course, enrollment)
      items.push({
        course,
        enrollment,
        percent: progress.percent,
        nextLessonId: progress.nextLessonId,
        isComplete: progress.isComplete,
        completedMinutes: progress.completedMinutes,
      })
    }

    const inProgress = items.filter(
      (i) => !i.isComplete && i.percent > 0,
    )
    const completed = items.filter((i) => i.isComplete)
    const notStarted = items.filter(
      (i) => !i.isComplete && i.percent === 0,
    )

    const totalLearningMinutes = items.reduce(
      (s, i) => s + i.completedMinutes,
      0,
    )

    return {
      enrolledCount: items.length,
      completedCount: completed.length,
      inProgressCount: inProgress.length,
      totalLearningMinutes,
      certificatesCount: certificates.length,
      // "Continue Learning" = in-progress + not-started, then completed
      enrolled: [...inProgress, ...notStarted, ...completed],
      inProgress,
      completed,
    }
  }, [enrollments, certificates, getCourse])
}

/**
 * Completed-lesson time (derived from lesson durations, not tracked
 * wall-clock time), formatted for sub-minute preview lessons too.
 */
export function formatLearningTime(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return '0m'
  if (minutes < 1) return `${Math.max(1, Math.round(minutes * 60))}s`
  const totalMinutes = Math.round(minutes)
  if (totalMinutes < 60) return `${totalMinutes}m`
  const hours = Math.floor(totalMinutes / 60)
  const mins = totalMinutes % 60
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`
}