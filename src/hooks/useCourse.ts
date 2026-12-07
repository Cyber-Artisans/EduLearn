import { useEffect, useState } from 'react'
import { courseService } from '../services/courseService'
import type { Course } from '../types/course'
import { useCatalog } from './useCatalog'

interface Fetched {
  id: string
  course: Course | null
}

/**
 * One course by id. Published courses come straight from the catalog; anything
 * else (e.g. an instructor's own draft) is fetched from the API.
 */
export function useCourse(id: string | undefined): {
  course: Course | undefined
  isLoading: boolean
} {
  const { getCourse } = useCatalog()
  const [fetched, setFetched] = useState<Fetched | null>(null)

  const fromCatalog = id ? getCourse(id) : undefined
  const needsFetch = Boolean(id) && !fromCatalog

  useEffect(() => {
    if (!needsFetch || !id) return
    let cancelled = false
    courseService
      .getById(id)
      .then((course) => {
        if (!cancelled) setFetched({ id, course })
      })
      .catch(() => {
        if (!cancelled) setFetched({ id, course: null })
      })
    return () => {
      cancelled = true
    }
  }, [needsFetch, id])

  const current = fetched && fetched.id === id ? fetched : null

  return {
    course: fromCatalog ?? current?.course ?? undefined,
    isLoading: needsFetch && current === null,
  }
}
