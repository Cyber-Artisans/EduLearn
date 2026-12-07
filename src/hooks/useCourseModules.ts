import { useEffect, useState } from 'react'
import { courseService } from '../services/courseService'
import type { Module } from '../types/lesson'

interface Result {
  courseId: string
  modules: Module[]
  error: string | null
}

const NO_MODULES: Module[] = []

/** A course's curriculum, loaded from the API (video links appear only if you may watch). */
export function useCourseModules(courseId: string | undefined): {
  modules: Module[]
  isLoading: boolean
  error: string | null
} {
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    if (!courseId) return
    let cancelled = false
    courseService
      .getModules(courseId)
      .then((modules) => {
        if (!cancelled) setResult({ courseId, modules, error: null })
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({
            courseId,
            modules: NO_MODULES,
            error:
              err instanceof Error ? err.message : 'Could not load the lessons.',
          })
        }
      })
    return () => {
      cancelled = true
    }
  }, [courseId])

  const current = result && result.courseId === courseId ? result : null

  return {
    modules: current?.modules ?? NO_MODULES,
    isLoading: Boolean(courseId) && current === null,
    error: current?.error ?? null,
  }
}
