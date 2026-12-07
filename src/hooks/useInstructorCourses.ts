import { useCallback, useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import { useCatalog } from './useCatalog'
import { courseService, type CreateCourseInput } from '../services/courseService'
import type { Course } from '../types/course'
import type { Module } from '../types/lesson'

interface State {
  courses: Course[]
  loaded: boolean
}

/** The logged-in instructor's own courses (drafts included), backed by the API. */
export function useInstructorCourses() {
  const { user } = useAuth()
  const { reload: reloadCatalog } = useCatalog()

  const isInstructor = user?.role === 'instructor'
  const [state, setState] = useState<State>({ courses: [], loaded: false })

  useEffect(() => {
    if (!isInstructor) return
    let cancelled = false
    courseService
      .listMine()
      .then((courses) => {
        if (!cancelled) setState({ courses, loaded: true })
      })
      .catch(() => {
        if (!cancelled) setState({ courses: [], loaded: true })
      })
    return () => {
      cancelled = true
    }
  }, [isInstructor, user?.id])

  const replaceCourse = useCallback((course: Course) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === course.id ? course : c)),
    }))
  }, [])

  const createCourse = useCallback(
    async (input: CreateCourseInput): Promise<Course> => {
      const course = await courseService.create(input)
      setState((prev) => ({ ...prev, courses: [course, ...prev.courses] }))
      void reloadCatalog({ silent: true })
      return course
    },
    [reloadCatalog],
  )

  const updateCourse = useCallback(
    async (id: string, patch: Partial<Course>): Promise<Course> => {
      const course = await courseService.update(id, patch)
      replaceCourse(course)
      void reloadCatalog({ silent: true })
      return course
    },
    [replaceCourse, reloadCatalog],
  )

  const deleteCourse = useCallback(
    async (id: string): Promise<void> => {
      await courseService.remove(id)
      setState((prev) => ({
        ...prev,
        courses: prev.courses.filter((c) => c.id !== id),
      }))
      void reloadCatalog({ silent: true })
    },
    [reloadCatalog],
  )

  /** Saves the curriculum and returns it with permanent ids. */
  const saveModules = useCallback(
    async (id: string, modules: Module[]): Promise<Module[]> => {
      const saved = await courseService.saveModules(id, modules)
      replaceCourse(saved.course)
      void reloadCatalog({ silent: true })
      return saved.modules
    },
    [replaceCourse, reloadCatalog],
<<<<<<< HEAD
  )

  /** Take over a course the server just changed (e.g. its length after a video upload). */
  const syncCourse = useCallback(
    (course: Course) => {
      replaceCourse(course)
      void reloadCatalog({ silent: true })
    },
    [replaceCourse, reloadCatalog],
=======
>>>>>>> origin/Branch-Rafew
  )

  const getCourse = useCallback(
    (id: string): Course | undefined =>
      state.courses.find((c) => c.id === id),
    [state.courses],
  )

  return {
    courses: state.courses,
    isLoading: isInstructor && !state.loaded,
    createCourse,
    updateCourse,
    deleteCourse,
    getCourse,
    saveModules,
<<<<<<< HEAD
    syncCourse,
=======
>>>>>>> origin/Branch-Rafew
  }
}
