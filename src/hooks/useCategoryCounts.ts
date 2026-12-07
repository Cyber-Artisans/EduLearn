import type { Category } from '../types/course'
import { useCatalog } from './useCatalog'

export interface CategoryWithCount extends Category {
  /** Live count of published courses in the category (from the API). */
  courseCount: number
}

/** The category list with live course counts. */
export function useCategoryCounts(): CategoryWithCount[] {
  return useCatalog().categories
}
