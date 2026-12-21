import { useEffect, useState } from 'react'
import { statsService, type PlatformStats } from '../services/statsService'

// Shared across Hero/Statistics/About so the page makes one /stats request.
let cached: Promise<PlatformStats> | null = null

function fetchStats(): Promise<PlatformStats> {
  if (!cached) {
    cached = statsService.get().catch((err) => {
      cached = null // let a later mount retry
      throw err
    })
  }
  return cached
}

export interface UseStats {
  stats: PlatformStats | null
  isLoading: boolean
  error: string | null
}

/**
 * Real platform counts. On error `stats` stays null and callers hide their
 * numbers rather than showing invented or zeroed figures.
 */
export function useStats(): UseStats {
  const [state, setState] = useState<UseStats>({
    stats: null,
    isLoading: true,
    error: null,
  })

  useEffect(() => {
    let cancelled = false
    fetchStats()
      .then((stats) => {
        if (!cancelled) setState({ stats, isLoading: false, error: null })
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            stats: null,
            isLoading: false,
            error:
              err instanceof Error ? err.message : 'Could not load stats.',
          })
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
