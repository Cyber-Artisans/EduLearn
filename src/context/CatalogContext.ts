import { createContext } from 'react'
import type { Category, Course } from '../types/course'
import type { Instructor } from '../types/instructor'

export interface CatalogContextValue {
  /** Every published course. */
  courses: Course[]
  /** Categories with live course counts. */
  categories: Category[]
  instructors: Instructor[]
  status: 'loading' | 'ready' | 'error'
  error: string | null
  getCourse: (id: string) => Course | undefined
  getInstructor: (id: string) => Instructor | undefined
  /** Fetches the catalog again. `silent` skips the loading state. */
  reload: (options?: { silent?: boolean }) => Promise<void>
}

export const CatalogContext = createContext<CatalogContextValue | undefined>(
  undefined,
)
