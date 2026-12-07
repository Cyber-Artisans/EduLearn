import { useEffect, useRef, useState } from 'react'
import { FiCheckCircle, FiTrash2, FiUpload, FiX } from 'react-icons/fi'
import {
  MAX_VIDEO_MB,
  checkVideoFile,
  uploadVideoFile,
  videoService,
} from '../../services/videoService'
import type { Course } from '../../types/course'
import type { Lesson } from '../../types/lesson'

/** A lesson only has a real (server) id once the curriculum has been saved. */
const REAL_ID = /^[a-f\d]{24}$/i

type Phase =
  | { kind: 'idle' }
  | { kind: 'uploading'; percent: number }
  | { kind: 'saving' }
  | { kind: 'removing' }
  | { kind: 'error'; message: string }

function formatDuration(seconds: number): string {
  const total = Math.round(seconds)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

interface LessonVideoUploadProps {
  courseId: string
  lesson: Lesson
  onChanged: (lesson: Lesson, course: Course) => void
}

export function LessonVideoUpload({
  courseId,
  lesson,
  onChanged,
}: LessonVideoUploadProps) {
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' })
  const [confirmRemove, setConfirmRemove] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  // Cancel an upload that is still running if this row goes away.
  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  if (!REAL_ID.test(lesson.id)) {
    return (
      <p className="text-xs text-base-content/50">
        Saving this lesson… you can add its video in a moment.
      </p>
    )
  }

  async function upload(file: File) {
    const problem = checkVideoFile(file)
    if (problem) {
      setPhase({ kind: 'error', message: problem })
      return
    }

    const controller = new AbortController()
    abortRef.current = controller
    try {
      setPhase({ kind: 'uploading', percent: 0 })
      const signature = await videoService.getUploadSignature(courseId, lesson.id)
      const { durationSeconds } = await uploadVideoFile(
        signature,
        file,
        (percent) => setPhase({ kind: 'uploading', percent }),
        controller.signal,
      )
      setPhase({ kind: 'saving' })
      const result = await videoService.confirm(courseId, lesson.id, durationSeconds)
      onChanged(result.lesson, result.course)
      setPhase({ kind: 'idle' })
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setPhase({ kind: 'idle' })
        return
      }
      setPhase({
        kind: 'error',
        message: err instanceof Error ? err.message : 'The upload failed. Please try again.',
      })
    } finally {
      abortRef.current = null
    }
  }

  async function remove() {
    setConfirmRemove(false)
    setPhase({ kind: 'removing' })
    try {
      const result = await videoService.remove(courseId, lesson.id)
      onChanged(result.lesson, result.course)
      setPhase({ kind: 'idle' })
    } catch (err) {
      setPhase({
        kind: 'error',
        message: err instanceof Error ? err.message : 'Could not remove the video.',
      })
    }
  }

  if (phase.kind === 'uploading') {
    return (
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <progress
          className="progress progress-primary w-40"
          value={phase.percent}
          max={100}
          aria-label="Upload progress"
        />
        <span className="tabular-nums">{phase.percent}%</span>
        <button
          type="button"
          className="btn btn-ghost btn-xs"
          onClick={() => abortRef.current?.abort()}
        >
          <FiX /> Cancel
        </button>
      </div>
    )
  }

  if (phase.kind === 'saving' || phase.kind === 'removing') {
    return (
      <p className="flex items-center gap-2 text-xs text-base-content/70">
        <span className="loading loading-spinner loading-xs" />
        {phase.kind === 'saving' ? 'Checking your video…' : 'Removing video…'}
      </p>
    )
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {lesson.hasVideo ? (
          <span className="badge badge-success badge-outline gap-1">
            <FiCheckCircle />
            Video attached
            {lesson.videoDurationSeconds
              ? ` · ${formatDuration(lesson.videoDurationSeconds)}`
              : ''}
          </span>
        ) : (
          <span className="text-base-content/50">No video yet</span>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/webm"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = '' // lets the same file be picked again
            if (file) void upload(file)
          }}
        />
        <button
          type="button"
          className="btn btn-outline btn-xs"
          onClick={() => inputRef.current?.click()}
        >
          <FiUpload /> {lesson.hasVideo ? 'Replace video' : 'Upload video'}
        </button>

        {lesson.hasVideo &&
          (confirmRemove ? (
            <>
              <span className="text-base-content/70">Remove this video?</span>
              <button type="button" className="btn btn-error btn-xs" onClick={() => void remove()}>
                Remove
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-xs"
                onClick={() => setConfirmRemove(false)}
              >
                Keep
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-ghost btn-xs text-error"
              onClick={() => setConfirmRemove(true)}
            >
              <FiTrash2 /> Remove
            </button>
          ))}

        <span className="text-base-content/40">MP4 or WebM, up to {MAX_VIDEO_MB} MB</span>
      </div>

      {phase.kind === 'error' && (
        <p role="alert" className="text-xs text-error">
          {phase.message}
        </p>
      )}
    </div>
  )
}
