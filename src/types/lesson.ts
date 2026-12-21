export interface LessonResource {
  label: string
  url: string
}

export interface Lesson {
  id: string
  title: string
  durationMinutes: number
  isPreview: boolean
  description: string
  /** Playback link (uploaded file or pasted external link), when you may watch. */
  videoUrl?: string
  /** The pasted external link itself, for the builder's edit field. */
  externalVideoUrl?: string
  /** Whether the video is an uploaded file or a pasted external link. */
  videoSource?: 'upload' | 'external'
  /** True if a video exists, even when you may not watch it yet. */
  hasVideo?: boolean
  videoDurationSeconds?: number
  resources: LessonResource[]
}

export interface Module {
  id: string
  courseId: string
  title: string
  order: number
  lessons: Lesson[]
  quizId?: string
}