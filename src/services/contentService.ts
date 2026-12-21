import type { SiteContent } from '../types/content'
import { apiRequest } from './apiClient'

// Team/FAQ copy changes rarely, so one fetch per page load is plenty.
let cached: Promise<SiteContent> | null = null

export const contentService = {
  get(): Promise<SiteContent> {
    if (!cached) {
      cached = apiRequest<{ data: SiteContent }>('/content', {
        auth: false,
      })
        .then((res) => res.data)
        .catch((err) => {
          cached = null // let a later mount retry
          throw err
        })
    }
    return cached
  },
}
