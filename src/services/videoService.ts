import type { Course } from '../types/course'
import type { Lesson } from '../types/lesson'
import { apiRequest } from './apiClient'

/** Cloudinary's free plan rejects bigger videos. */
export const MAX_VIDEO_MB = 100

const ACCEPTED_TYPES = ['video/mp4', 'video/webm']

/** Returns a reason the file can't be uploaded, or null if it looks fine. */
export function checkVideoFile(file: File): string | null {
  if (file.size === 0) return 'That file is empty.'
  if (!ACCEPTED_TYPES.includes(file.type) && !/\.(mp4|webm)$/i.test(file.name)) {
    return 'Please choose an MP4 or WebM video.'
  }
  if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
    return `This video is ${Math.round(file.size / 1024 / 1024)} MB. The limit is ${MAX_VIDEO_MB} MB, so try compressing it first.`
  }
  return null
}

export interface UploadSignature {
  uploadUrl: string
  /** Every field must be sent, unchanged, together with the file. */
  fields: Record<string, string>
}

interface LessonResponse {
  data: { lesson: Lesson; course: Course }
}

const base = (courseId: string, lessonId: string) =>
  `/courses/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(lessonId)}/video`

export const videoService = {
  /** Step 1: ask the server for permission to upload this lesson's video. */
  async getUploadSignature(courseId: string, lessonId: string): Promise<UploadSignature> {
    const res = await apiRequest<{ data: UploadSignature }>(
      `${base(courseId, lessonId)}/upload-signature`,
      { method: 'POST' },
    )
    return res.data
  },

  /** Step 3: tell the server the upload finished so it can verify and attach it. */
  async confirm(
    courseId: string,
    lessonId: string,
    durationSeconds?: number,
  ): Promise<{ lesson: Lesson; course: Course }> {
    const res = await apiRequest<LessonResponse>(`${base(courseId, lessonId)}/confirm`, {
      method: 'POST',
      body: { durationSeconds },
    })
    return res.data
  },

  async remove(courseId: string, lessonId: string): Promise<{ lesson: Lesson; course: Course }> {
    const res = await apiRequest<LessonResponse>(base(courseId, lessonId), {
      method: 'DELETE',
    })
    return res.data
  },
}

function parseJson(text: string): { duration?: unknown; error?: { message?: unknown } } | null {
  try {
    const parsed: unknown = JSON.parse(text)
    return parsed && typeof parsed === 'object' ? (parsed as never) : null
  } catch {
    return null
  }
}

/**
 * Step 2: sends the file straight to Cloudinary (it never passes through our server).
 * Uses XMLHttpRequest because `fetch` can't report upload progress.
 * Rejects with a DOMException named "AbortError" if cancelled.
 */
export function uploadVideoFile(
  signature: UploadSignature,
  file: File,
  onProgress: (percent: number) => void,
  signal: AbortSignal,
): Promise<{ durationSeconds?: number }> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Upload cancelled', 'AbortError'))
      return
    }

    const xhr = new XMLHttpRequest()
    xhr.open('POST', signature.uploadUrl)

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)))
      }
    }

    xhr.onload = () => {
      const body = parseJson(xhr.responseText)
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve({
          durationSeconds: typeof body?.duration === 'number' ? body.duration : undefined,
        })
        return
      }
      const message = body?.error?.message
      reject(
        new Error(
          typeof message === 'string' && message
            ? message
            : 'The upload failed. Please try again.',
        ),
      )
    }
    xhr.onerror = () =>
      reject(new Error('Network problem during the upload. Check your connection and try again.'))
    xhr.onabort = () => reject(new DOMException('Upload cancelled', 'AbortError'))

    signal.addEventListener('abort', () => xhr.abort(), { once: true })

    const form = new FormData()
    for (const [key, value] of Object.entries(signature.fields)) form.append(key, value)
    form.append('file', file) // the file goes last
    xhr.send(form)
  })
}
