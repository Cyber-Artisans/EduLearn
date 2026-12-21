import { apiRequest } from './apiClient'

/** Platform-wide counts from GET /stats. Every number is a real count. */
export interface PlatformStats {
  students: number
  instructors: number
  courses: number
  categories: number
  enrollments: number
  lessonsCompleted: number
  reviews: number
}

export const statsService = {
  async get(): Promise<PlatformStats> {
    const res = await apiRequest<{ data: { stats: PlatformStats } }>('/stats', {
      auth: false,
    })
    return res.data.stats
  },
}
