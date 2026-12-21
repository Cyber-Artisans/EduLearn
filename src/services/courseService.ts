import type { Course, Level } from '../types/course'
import type { Module } from '../types/lesson'
import { apiRequest } from './apiClient'

export interface CreateCourseInput {
  title: string
  description: string
  longDescription?: string
  thumbnail: string
  categoryId: string
  level: Level
  price: number
  isFree: boolean
  tags: string[]
  requirements: string[]
  outcomes: string[]
  // No status: new courses always start as drafts on the server.
}

/** The only course fields the API lets an instructor change. */
const UPDATABLE_KEYS = [
  'title',
  'description',
  'longDescription',
  'thumbnail',
  'categoryId',
  'level',
  'price',
  'isFree',
  'tags',
  'requirements',
  'outcomes',
  'status',
] as const

const PAGE_SIZE = 100
const MAX_PAGES = 20

export const courseService = {
  /** Every published course (fetched in pages of 100). */
  async listPublished(): Promise<Course[]> {
    const all: Course[] = []
    for (let page = 1; page <= MAX_PAGES; page++) {
      const res = await apiRequest<{
        data: { courses: Course[]; total: number }
      }>(`/courses?limit=${PAGE_SIZE}&page=${page}&sort=popular`, {
        auth: false,
      })
      all.push(...res.data.courses)
      if (all.length >= res.data.total || res.data.courses.length === 0) break
    }
    return all
  },

  async getById(idOrSlug: string): Promise<Course> {
    const res = await apiRequest<{ data: { course: Course } }>(
      `/courses/${encodeURIComponent(idOrSlug)}`,
    )
    return res.data.course
  },

  /** The logged-in instructor's own courses, drafts included. */
  async listMine(): Promise<Course[]> {
    const res = await apiRequest<{ data: { courses: Course[] } }>(
      '/courses/mine',
    )
    return res.data.courses
  },

  async create(input: CreateCourseInput): Promise<Course> {
    const res = await apiRequest<{ data: { course: Course } }>('/courses', {
      method: 'POST',
      body: input,
    })
    return res.data.course
  },

  async update(id: string, patch: Partial<Course>): Promise<Course> {
    const body: Record<string, unknown> = {}
    for (const key of UPDATABLE_KEYS) {
      if (patch[key] !== undefined) body[key] = patch[key]
    }
    const res = await apiRequest<{ data: { course: Course } }>(
      `/courses/${id}`,
      { method: 'PATCH', body },
    )
    return res.data.course
  },

  async remove(id: string): Promise<void> {
    await apiRequest(`/courses/${id}`, { method: 'DELETE' })
  },

  async getModules(courseId: string): Promise<Module[]> {
    const res = await apiRequest<{ data: { modules: Module[] } }>(
      `/courses/${courseId}/modules`,
    )
    return res.data.modules
  },

  /** Saves the whole curriculum. The server returns it back with permanent ids. */
  async saveModules(
    courseId: string,
    modules: Module[],
  ): Promise<{ course: Course; modules: Module[] }> {
    const res = await apiRequest<{
      data: { course: Course; modules: Module[] }
    }>(`/courses/${courseId}/modules`, {
      method: 'PUT',
      body: {
        modules: modules.map((m) => ({
          id: m.id,
          title: m.title,
          lessons: m.lessons.map((l) => ({
            id: l.id,
            title: l.title,
            durationMinutes: l.durationMinutes,
            isPreview: l.isPreview,
            description: l.description,
            // Pasted external link ('' clears it). Uploaded videos are
            // managed by their own endpoints and never sent back.
            videoUrl: l.externalVideoUrl ?? '',
            resources: l.resources,
          })),
        })),
      },
    })
    return res.data
  },
}
