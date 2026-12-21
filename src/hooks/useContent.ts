import { useEffect, useState } from 'react'
import { contentService } from '../services/contentService'
import type { SiteContent } from '../types/content'

export interface UseContent {
  content: SiteContent | null
  isLoading: boolean
  error: string | null
}

/** Team + FAQ copy from GET /content (cached in the service). */
export function useContent(): UseContent {
  const [state, setState] = useState<UseContent>({
    content: null,
    isLoading: true,
    error: null,
  })

  useEffect(() => {
    let cancelled = false
    contentService
      .get()
      .then((content) => {
        if (!cancelled) setState({ content, isLoading: false, error: null })
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            content: null,
            isLoading: false,
            error:
              err instanceof Error ? err.message : 'Could not load content.',
          })
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
