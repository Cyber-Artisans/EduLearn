import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { catalogService } from '../services/catalogService'
import { courseService } from '../services/courseService'
import type { Category, Course } from '../types/course'
import type { Instructor } from '../types/instructor'
import { CatalogContext, type CatalogContextValue } from './CatalogContext'

interface CatalogState {
  courses: Course[]
  categories: Category[]
  instructors: Instructor[]
  status: 'loading' | 'ready' | 'error'
  error: string | null
  /** True once the first load has finished, successfully or not. */
  loadedOnce: boolean
}

const INITIAL_STATE: CatalogState = {
  courses: [],
  categories: [],
  instructors: [],
  status: 'loading',
  error: null,
  loadedOnce: false,
}

async function fetchCatalog() {
  const [courses, categories, instructors] = await Promise.all([
    courseService.listPublished(),
    catalogService.listCategories(),
    catalogService.listInstructors(),
  ])
  return { courses, categories, instructors }
}

function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : 'Could not load the courses.'
}

interface CatalogProviderProps {
  children: ReactNode
}

export function CatalogProvider({ children }: CatalogProviderProps) {
  const [state, setState] = useState<CatalogState>(INITIAL_STATE)

  useEffect(() => {
    let cancelled = false
    fetchCatalog()
      .then((data) => {
        if (!cancelled) {
          setState({ ...data, status: 'ready', error: null, loadedOnce: true })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setState((prev) => ({
            ...prev,
            status: 'error',
            error: messageOf(err),
            loadedOnce: true,
          }))
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const reload = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) {
      setState((prev) => ({ ...prev, status: 'loading', error: null }))
    }
    try {
      const data = await fetchCatalog()
      setState({ ...data, status: 'ready', error: null, loadedOnce: true })
    } catch (err) {
      setState((prev) => ({
        ...prev,
        status: 'error',
        error: messageOf(err),
        loadedOnce: true,
      }))
    }
  }, [])

  const { courses, instructors } = state

  const getCourse = useCallback(
    (id: string) => courses.find((c) => c.id === id),
    [courses],
  )
  const getInstructor = useCallback(
    (id: string) => instructors.find((i) => i.id === id),
    [instructors],
  )

  const value = useMemo<CatalogContextValue>(
    () => ({
      courses: state.courses,
      categories: state.categories,
      instructors: state.instructors,
      status: state.status,
      error: state.error,
      getCourse,
      getInstructor,
      reload,
    }),
    [state, getCourse, getInstructor, reload],
  )

  // The first load blocks the app so every page can rely on the catalog being there.
  if (!state.loadedOnce) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-base-100">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="text-sm text-base-content/60">Loading EduLearn…</p>
      </div>
    )
  }

  return (
    <CatalogContext.Provider value={value}>
      {children}
      {state.status === 'error' && (
        <div
          role="alert"
          className="alert alert-warning fixed bottom-4 left-4 z-50 w-auto max-w-sm shadow-lg"
        >
          <span className="text-sm">
            Can't reach the EduLearn server. {state.error}
          </span>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => void reload()}
          >
            Retry
          </button>
        </div>
      )}
    </CatalogContext.Provider>
  )
}
