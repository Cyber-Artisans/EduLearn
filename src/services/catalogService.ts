import type { Category, Course } from '../types/course'
import type { Instructor } from '../types/instructor'
import { apiRequest } from './apiClient'

export const catalogService = {
  async listCategories(): Promise<Category[]> {
    const res = await apiRequest<{ data: { categories: Category[] } }>(
      '/categories',
      { auth: false },
    )
    return res.data.categories
  },

  async listInstructors(): Promise<Instructor[]> {
    const res = await apiRequest<{ data: { instructors: Instructor[] } }>(
      '/instructors',
      { auth: false },
    )
    return res.data.instructors
  },

  /** One instructor's public profile plus their published courses. */
  async getInstructor(
    id: string,
  ): Promise<{ instructor: Instructor; courses: Course[] }> {
    const res = await apiRequest<{
      data: { instructor: Instructor; courses: Course[] }
    }>(`/instructors/${encodeURIComponent(id)}`, { auth: false })
    return res.data
  },
}
