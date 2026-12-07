import { createContext } from 'react'
import type { Enrollment } from '../types/enrollment'

export interface EnrollmentContextValue {
  enrollments: Enrollment[]
  isEnrolled: (courseId: string) => boolean
  getEnrollment: (courseId: string) => Enrollment | undefined
  /** Rejects with a readable message if the server refuses (e.g. your own course). */
  enroll: (courseId: string) => Promise<void>
  unenroll: (courseId: string) => Promise<void>
  /**
   * The screen updates instantly and the server confirms in the background.
   * `lessonIds` (the course's lessons, in order) only sharpens the instant estimate;
   * the server always calculates the real progress.
   */
  markLessonComplete: (
    courseId: string,
    lessonId: string,
    lessonIds?: string[],
  ) => void
  markLessonIncomplete: (
    courseId: string,
    lessonId: string,
    lessonIds?: string[],
  ) => void
  setLastLesson: (courseId: string, lessonId: string) => void
}

export const EnrollmentContext = createContext<
  EnrollmentContextValue | undefined
>(undefined)
