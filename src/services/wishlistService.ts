import type { Course } from '../types/course'
import { apiRequest } from './apiClient'

const enc = encodeURIComponent

/**
 * Logged-in wishlists live on the server. Guests keep a local list under a
 * guest key; it is merged into the account via /sync on login, then cleared.
 */
const GUEST_KEY = 'edulearn.wishlist.guest'
/** Pre-API storage: { [userId]: courseIds }. Merged once on login, then dropped. */
const LEGACY_KEY = 'edulearn.wishlist'

function readIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : []
  } catch {
    return []
  }
}

function writeIds(key: string, ids: string[]): void {
  try {
    if (ids.length === 0) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(ids))
  } catch {
    // ignore
  }
}

export interface WishlistData {
  courseIds: string[]
  courses: Course[]
}

export const wishlistService = {
  // --- Server (logged in) ---

  async listMine(): Promise<WishlistData> {
    const res = await apiRequest<{ data: WishlistData }>('/users/me/wishlist')
    return res.data
  },

  async add(courseId: string): Promise<string[]> {
    const res = await apiRequest<{ data: { courseIds: string[] } }>(
      `/users/me/wishlist/${enc(courseId)}`,
      { method: 'PUT' },
    )
    return res.data.courseIds
  },

  async remove(courseId: string): Promise<string[]> {
    const res = await apiRequest<{ data: { courseIds: string[] } }>(
      `/users/me/wishlist/${enc(courseId)}`,
      { method: 'DELETE' },
    )
    return res.data.courseIds
  },

  /** Merge local ids into the account wishlist; returns the merged list. */
  async sync(courseIds: string[]): Promise<string[]> {
    const res = await apiRequest<{ data: { courseIds: string[] } }>(
      '/users/me/wishlist/sync',
      { method: 'POST', body: { courseIds } },
    )
    return res.data.courseIds
  },

  // --- Guest (local only) ---

  listGuest(): string[] {
    return readIds(GUEST_KEY)
  },

  addGuest(courseId: string): string[] {
    const ids = readIds(GUEST_KEY)
    if (!ids.includes(courseId)) writeIds(GUEST_KEY, [...ids, courseId])
    return readIds(GUEST_KEY)
  },

  removeGuest(courseId: string): string[] {
    writeIds(
      GUEST_KEY,
      readIds(GUEST_KEY).filter((id) => id !== courseId),
    )
    return readIds(GUEST_KEY)
  },

  clearGuest(): void {
    writeIds(GUEST_KEY, [])
  },

  /**
   * Ids saved locally before this login (guest list + any pre-API per-user
   * list), to merge into the account. Call `clearLocal` after a successful sync.
   */
  pendingLocalIds(userId: string): string[] {
    const ids = new Set(readIds(GUEST_KEY))
    try {
      const raw = localStorage.getItem(LEGACY_KEY)
      if (raw) {
        const parsed: unknown = JSON.parse(raw)
        if (parsed && typeof parsed === 'object') {
          const legacy = (parsed as Record<string, unknown>)[userId]
          if (Array.isArray(legacy)) {
            for (const id of legacy) {
              if (typeof id === 'string') ids.add(id)
            }
          }
        }
      }
    } catch {
      // ignore
    }
    return [...ids]
  },

  clearLocal(userId: string): void {
    writeIds(GUEST_KEY, [])
    try {
      const raw = localStorage.getItem(LEGACY_KEY)
      if (!raw) return
      const parsed: unknown = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') {
        const all = parsed as Record<string, unknown>
        delete all[userId]
        if (Object.keys(all).length === 0) localStorage.removeItem(LEGACY_KEY)
        else localStorage.setItem(LEGACY_KEY, JSON.stringify(all))
      }
    } catch {
      // ignore
    }
  },
}
