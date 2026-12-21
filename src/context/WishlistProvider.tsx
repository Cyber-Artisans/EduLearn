import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { wishlistService } from '../services/wishlistService'
import { useCatalog } from '../hooks/useCatalog'
import { WishlistContext, type WishlistContextValue } from './WishlistContext'
import type { Course } from '../types/course'

interface WishlistProviderProps {
  children: ReactNode
  userId: string | null
}

/**
 * Remounted per user (see App), so state starts fresh on login/logout.
 * Logged in: the server is the source of truth, with optimistic toggles.
 * Guest: a local list that merges into the account on login via /sync.
 */
export function WishlistProvider({ children, userId }: WishlistProviderProps) {
  const { getCourse } = useCatalog()
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    userId ? [] : wishlistService.listGuest(),
  )
  const [serverCourses, setServerCourses] = useState<Course[]>([])
  const [isLoading, setIsLoading] = useState(Boolean(userId))
  const [error, setError] = useState<string | null>(null)
  const loadSeq = useRef(0)
  const touchedDuringLoad = useRef(false)
  const loadRef = useRef<() => Promise<void>>(async () => {})

  const load = useCallback((): Promise<void> => {
    if (!userId) return Promise.resolve()
    const seq = ++loadSeq.current
    // Merge anything saved as a guest (or in the old browser-only list)
    // into the account before reading it back.
    const pending = wishlistService.pendingLocalIds(userId)
    const syncStep =
      pending.length > 0
        ? wishlistService
            .sync(pending)
            .then(() => wishlistService.clearLocal(userId))
        : Promise.resolve()
    return syncStep
      .then(() => wishlistService.listMine())
      .then((data) => {
        if (loadSeq.current !== seq) return
        // A toggle during the load already hit the server; read once more so
        // the optimistic change is not clobbered by this older snapshot.
        if (touchedDuringLoad.current) {
          touchedDuringLoad.current = false
          void loadRef.current()
          return
        }
        setWishlistIds(data.courseIds)
        setServerCourses(data.courses)
        setError(null)
      })
      .catch((err) => {
        if (loadSeq.current !== seq) return
        setError(
          err instanceof Error
            ? err.message
            : 'Could not load your wishlist.',
        )
      })
      .finally(() => {
        if (loadSeq.current === seq) setIsLoading(false)
      })
  }, [userId])

  useEffect(() => {
    loadRef.current = load
  }, [load])

  useEffect(() => {
    void load()
  }, [load])

  const refresh = useCallback(() => {
    setIsLoading(true)
    void load()
  }, [load])

  const applyOptimistic = useCallback(
    (courseId: string, next: boolean) => {
      setWishlistIds((prev) =>
        next
          ? prev.includes(courseId)
            ? prev
            : [...prev, courseId]
          : prev.filter((id) => id !== courseId),
      )
      setServerCourses((prev) => {
        if (!next) return prev.filter((c) => c.id !== courseId)
        if (prev.some((c) => c.id === courseId)) return prev
        const course = getCourse(courseId)
        return course ? [...prev, course] : prev
      })
    },
    [getCourse],
  )

  const setWishlisted = useCallback(
    (courseId: string, next: boolean) => {
      setError(null)
      if (!userId) {
        setWishlistIds(
          next
            ? wishlistService.addGuest(courseId)
            : wishlistService.removeGuest(courseId),
        )
        return
      }
      if (isLoading) touchedDuringLoad.current = true
      applyOptimistic(courseId, next)
      const request = next
        ? wishlistService.add(courseId)
        : wishlistService.remove(courseId)
      request
        .then((courseIds) => {
          setWishlistIds(courseIds)
          // Keep course records in step; fetch any we don't have locally.
          setServerCourses((prev) => {
            const kept = prev.filter((c) => courseIds.includes(c.id))
            const missing = courseIds.filter(
              (id) => !kept.some((c) => c.id === id),
            )
            if (missing.length === 0) return kept
            const fromCatalog = missing
              .map((id) => getCourse(id))
              .filter((c): c is Course => Boolean(c))
            if (fromCatalog.length < missing.length) void load()
            return [...kept, ...fromCatalog]
          })
        })
        .catch((err) => {
          applyOptimistic(courseId, !next) // rollback
          setError(
            err instanceof Error
              ? err.message
              : 'Could not update your wishlist.',
          )
        })
    },
    [userId, isLoading, applyOptimistic, getCourse, load],
  )

  const add = useCallback(
    (courseId: string) => setWishlisted(courseId, true),
    [setWishlisted],
  )
  const remove = useCallback(
    (courseId: string) => setWishlisted(courseId, false),
    [setWishlisted],
  )
  const toggle = useCallback(
    (courseId: string) =>
      setWishlisted(courseId, !wishlistIds.includes(courseId)),
    [setWishlisted, wishlistIds],
  )

  const clear = useCallback(() => {
    setError(null)
    if (!userId) {
      wishlistService.clearGuest()
      setWishlistIds([])
      return
    }
    const previousIds = wishlistIds
    const previousCourses = serverCourses
    setWishlistIds([])
    setServerCourses([])
    Promise.all(previousIds.map((id) => wishlistService.remove(id))).catch(
      (err) => {
        setWishlistIds(previousIds)
        setServerCourses(previousCourses)
        setError(
          err instanceof Error
            ? err.message
            : 'Could not clear your wishlist.',
        )
        void load() // resync with whatever the server kept
      },
    )
  }, [userId, wishlistIds, serverCourses, load])

  const isWishlisted = useCallback(
    (courseId: string) => wishlistIds.includes(courseId),
    [wishlistIds],
  )

  const wishlistCourses = useMemo<Course[]>(() => {
    if (userId) {
      // Preserve wishlist order; fall back to the catalog for any course the
      // API list has not caught up with yet (optimistic adds).
      return wishlistIds
        .map(
          (id) =>
            serverCourses.find((c) => c.id === id) ?? getCourse(id),
        )
        .filter((c): c is Course => Boolean(c))
    }
    return wishlistIds
      .map((id) => getCourse(id))
      .filter((c): c is Course => Boolean(c))
  }, [userId, wishlistIds, serverCourses, getCourse])

  const value = useMemo<WishlistContextValue>(
    () => ({
      wishlistIds,
      wishlistCourses,
      isLoading,
      error,
      isWishlisted,
      add,
      remove,
      toggle,
      clear,
      refresh,
    }),
    [
      wishlistIds,
      wishlistCourses,
      isLoading,
      error,
      isWishlisted,
      add,
      remove,
      toggle,
      clear,
      refresh,
    ],
  )

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  )
}
