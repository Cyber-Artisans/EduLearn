// Small fetch wrapper used by every service that talks to the EduLearn backend.

const API_URL: string =
  import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'

const TOKEN_KEY = 'edulearn.token'

export const tokenStore = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  set(token: string): void {
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      // ignore
    }
  },
  clear(): void {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      // ignore
    }
  },
}

export class ApiRequestError extends Error {
  readonly status: number
  readonly details?: unknown

  constructor(message: string, status: number, details?: unknown) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
    this.details = details
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  /** Send the saved login token. Defaults to true. */
  auth?: boolean
  /** Abort after this many milliseconds (e.g. slow AI/cold-start calls). */
  timeoutMs?: number
}

/** Turns the backend's error JSON into one readable sentence. */
function readableMessage(payload: unknown, status: number): string {
  if (payload && typeof payload === 'object') {
    const { message, details } = payload as {
      message?: unknown
      details?: unknown
    }
    // Validation errors arrive as { field: ['message', ...] } - show the first one.
    if (details && typeof details === 'object') {
      const first = Object.values(details as Record<string, unknown>)
        .flat()
        .find((v): v is string => typeof v === 'string')
      if (first) return first
    }
    if (typeof message === 'string' && message) return message
  }
  return status >= 500
    ? 'The server had a problem. Please try again.'
    : 'Something went wrong. Please try again.'
}

export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, auth = true, timeoutMs }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const token = tokenStore.get()
  if (auth && token) headers.Authorization = `Bearer ${token}`

  let response: Response
  const controller = timeoutMs ? new AbortController() : undefined
  const timer = controller
    ? setTimeout(() => controller.abort(), timeoutMs)
    : undefined
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller?.signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiRequestError(
        'The server took too long to respond. Please try again.',
        0,
      )
    }
    throw new ApiRequestError(
      'Cannot reach the server. Check your connection and try again.',
      0,
    )
  } finally {
    if (timer) clearTimeout(timer)
  }

  let payload: unknown = null
  try {
    payload = await response.json()
  } catch {
    // empty or non-JSON body
  }

  if (!response.ok) {
    const details =
      payload && typeof payload === 'object'
        ? (payload as { details?: unknown }).details
        : undefined
    throw new ApiRequestError(
      readableMessage(payload, response.status),
      response.status,
      details,
    )
  }

  return payload as T
}
