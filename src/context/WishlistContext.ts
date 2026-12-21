import { createContext } from 'react'
import type { Course } from '../types/course'

export interface WishlistContextValue {
  wishlistIds: string[]
  /** Full course records for the wishlist (from the API when logged in). */
  wishlistCourses: Course[]
  isLoading: boolean
  error: string | null
  isWishlisted: (courseId: string) => boolean
  add: (courseId: string) => void
  remove: (courseId: string) => void
  toggle: (courseId: string) => void
  clear: () => void
  refresh: () => void
}

export const WishlistContext = createContext<WishlistContextValue | undefined>(
  undefined,
)
