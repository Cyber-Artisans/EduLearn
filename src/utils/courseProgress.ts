import type { Course } from '../types/course'
import type { Enrollment } from '../types/enrollment'
import type { Lesson, Module } from '../types/lesson'

export interface FlatLesson {
  lesson: Lesson
  module: Module
  index: number // global index across all modules
}

/** Flatten all lessons of a course into a single ordered list. */
export function flattenLessons(modules: Module[]): FlatLesson[] {
  const flat: FlatLesson[] = []
  let index = 0
  for (const mod of modules) {
    for (const lesson of mod.lessons) {
      flat.push({ lesson, module: mod, index })
      index++
    }
  }
  return flat
}

export interface CourseProgress {
  totalLessons: number
  completedLessons: number
  percent: number
  nextLessonId: string | null
  lastCompletedLessonId: string | null
  isComplete: boolean
  totalMinutes: number
  completedMinutes: number
}

/**
 * Progress for one enrollment.
 *
 * Pass `lessonIds` (the course's current lessons, in order) for exact numbers.
 * Without it the course's saved lesson count is used, which is enough for
 * dashboards, where the full curriculum isn't loaded.
 */
export function computeCourseProgress(
  course: Pick<Course, 'lessonCount' | 'durationHours'>,
  enrollment: Enrollment | undefined,
  lessonIds?: string[],
): CourseProgress {
  const totalLessons = lessonIds ? lessonIds.length : course.lessonCount
  const totalMinutes = Math.round(course.durationHours * 60)

  if (!enrollment) {
    return {
      totalLessons,
      completedLessons: 0,
      percent: 0,
      nextLessonId: lessonIds?.[0] ?? null,
      lastCompletedLessonId: null,
      isComplete: false,
      totalMinutes,
      completedMinutes: 0,
    }
  }

  const completed = new Set(enrollment.completedLessonIds)

  let completedLessons: number
  let nextLessonId: string | null = null
  let lastCompletedLessonId: string | null

  if (lessonIds) {
    completedLessons = lessonIds.filter((id) => completed.has(id)).length
    nextLessonId = lessonIds.find((id) => !completed.has(id)) ?? null
    lastCompletedLessonId =
      [...lessonIds].reverse().find((id) => completed.has(id)) ?? null
  } else {
    completedLessons = Math.min(completed.size, totalLessons)
    const ids = enrollment.completedLessonIds
    lastCompletedLessonId = ids.length > 0 ? ids[ids.length - 1] : null
  }

  const percent =
    totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100)
  const completedMinutes =
    totalLessons === 0
      ? 0
      : Math.round((totalMinutes * completedLessons) / totalLessons)

  return {
    totalLessons,
    completedLessons,
    percent,
    nextLessonId,
    lastCompletedLessonId,
    isComplete: totalLessons > 0 && completedLessons >= totalLessons,
    totalMinutes,
    completedMinutes,
  }
}
