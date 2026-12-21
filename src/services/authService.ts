import type { Role, User } from '../types/user'
import { ApiRequestError, apiRequest, tokenStore } from './apiClient'

const STORAGE_KEY = 'edulearn.user'

export class AuthError extends Error {
  /** HTTP status from the server (0 = could not reach the server). */
  readonly status: number

  constructor(message: string, status = 0) {
    super(message)
    this.name = 'AuthError'
    this.status = status
  }
}

interface SessionResponse {
  data: { user: User; token: string }
}

interface UserResponse {
  data: { user: User }
}

/** Calls the API and reports failures as AuthError, which the auth pages already handle. */
async function call<T>(
  path: string,
  options?: Parameters<typeof apiRequest>[1],
): Promise<T> {
  try {
    return await apiRequest<T>(path, options)
  } catch (err) {
    if (err instanceof ApiRequestError) {
      throw new AuthError(err.message, err.status)
    }
    throw err
  }
}

function readCachedUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as User) : null
  } catch {
    return null
  }
}

function writeCachedUser(user: User | null): void {
  try {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

export const authService = {
  getToken(): string | null {
    return tokenStore.get()
  },

  /**
   * The user saved from the last login, for an instant first render.
   * Without a saved token there is no real session, so this is null.
   */
  getCurrentUser(): User | null {
    if (!tokenStore.get()) return null
    return readCachedUser()
  },

  setCurrentUser(user: User | null): void {
    writeCachedUser(user)
  },

  async login(email: string, password: string): Promise<User> {
    const res = await call<SessionResponse>('/auth/login', {
      method: 'POST',
      body: { email: email.trim(), password },
      auth: false,
    })
    tokenStore.set(res.data.token)
    writeCachedUser(res.data.user)
    return res.data.user
  },

  async register(input: {
    name: string
    email: string
    password: string
    role?: Role
  }): Promise<User> {
    const res = await call<SessionResponse>('/auth/register', {
      method: 'POST',
      body: {
        name: input.name.trim(),
        email: input.email.trim(),
        password: input.password,
        role: input.role,
      },
      auth: false,
    })
    tokenStore.set(res.data.token)
    writeCachedUser(res.data.user)
    return res.data.user
  },

  /** Asks the server who is logged in. Fails with status 401 if the token expired. */
  async refreshCurrentUser(): Promise<User> {
    const res = await call<UserResponse>('/auth/me')
    writeCachedUser(res.data.user)
    return res.data.user
  },

  async updateProfile(
    patch: Partial<Pick<User, 'name' | 'bio' | 'avatar'>>,
  ): Promise<User> {
    const res = await call<UserResponse>('/users/me', {
      method: 'PATCH',
      body: patch,
    })
    writeCachedUser(res.data.user)
    return res.data.user
  },

  async changePassword(
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const res = await call<{ data?: { token?: string } }>('/auth/password', {
      method: 'PATCH',
      body: { currentPassword, newPassword },
    })
    // Changing the password invalidates older sessions; keep this one alive.
    if (res.data?.token) tokenStore.set(res.data.token)
  },

  /** Always resolves with the server's generic message (no account leak). */
  async forgotPassword(email: string): Promise<string> {
    const res = await call<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: { email: email.trim() },
      auth: false,
    })
    return res.message
  },

  async resetPassword(token: string, password: string): Promise<string> {
    const res = await call<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: { token, password },
      auth: false,
    })
    return res.message
  },

  logout(): void {
    tokenStore.clear()
    writeCachedUser(null)
  },
}
