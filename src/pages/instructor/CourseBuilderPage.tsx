import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiAlertCircle, FiArrowLeft, FiPlus } from 'react-icons/fi'
import { EmptyState } from '../../components/common/EmptyState'
import { BuilderModuleCard } from '../../components/instructor/BuilderModuleCard'
import {
  CoursePublishButton,
  CourseStatusBadge,
} from '../../components/instructor/CoursePublishControls'
import { useCourseModules } from '../../hooks/useCourseModules'
import { useInstructorCourses } from '../../hooks/useInstructorCourses'
import type { Lesson, Module } from '../../types/lesson'
import type { Course } from '../../types/course'
import { formatTotalDuration } from '../../utils/duration'

/** Edits are sent to the server this long after the instructor stops typing. */
const SAVE_DELAY_MS = 500

/** Temporary id for a new module or lesson; the server swaps in a permanent one on save. */
function tempId(prefix: string): string {
  return `tmp-${prefix}-${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 6)}`
}

export default function CourseBuilderPage() {
  const { id } = useParams<{ id: string }>()
  const { getCourse, saveModules, syncCourse, updateCourse, isLoading } =
    useInstructorCourses()

  const course = id ? getCourse(id) : undefined
  const { modules, isLoading: modulesLoading } = useCourseModules(
    course ? id : undefined,
  )

  if (isLoading || (course && modulesLoading)) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    )
  }

  if (!course || !id) {
    return (
      <EmptyState
        icon={FiAlertCircle}
        title="Course not found"
        description="This course doesn't exist or you don't have permission to edit it."
        action={
          <Link to="/instructor/courses" className="btn btn-primary">
            Back to my courses
          </Link>
        }
      />
    )
  }

  // Keyed by id → remounts the builder when the route param changes,
  // so the inner component never needs a reset effect.
  return (
    <CourseBuilderRunner
      key={id}
      courseId={id}
      course={course}
      initialModules={modules}
      saveModules={saveModules}
      syncCourse={syncCourse}
      onSetStatus={async (status) => {
        await updateCourse(id, { status })
      }}
    />
  )
}

type SaveState = 'idle' | 'saving' | 'saved' | 'error'

interface CourseBuilderRunnerProps {
  courseId: string
  course: Course
  initialModules: Module[]
  saveModules: (courseId: string, modules: Module[]) => Promise<Module[]>
  syncCourse: (course: Course) => void
  onSetStatus: (status: 'draft' | 'published') => Promise<void>
}

function CourseBuilderRunner({
  courseId,
  course,
  initialModules,
  saveModules,
  syncCourse,
  onSetStatus,
}: CourseBuilderRunnerProps) {
  const [modules, setModules] = useState<Module[]>(initialModules)
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [saveError, setSaveError] = useState<string | null>(null)

  // The newest curriculum, kept in a ref so quick edits never build on stale state.
  const latest = useRef<Module[]>(initialModules)
  const timer = useRef<number | undefined>(undefined)
  const inFlight = useRef(false)
  const dirty = useRef(false)

  /** Sends the newest curriculum. Only one request runs at a time. */
  const flush = useCallback(async () => {
    if (inFlight.current) return
    inFlight.current = true
    try {
      while (dirty.current) {
        dirty.current = false
        const snapshot = latest.current
        setSaveState('saving')
        try {
          const saved = await saveModules(courseId, snapshot)
          // Take the server's permanent ids, unless the instructor kept editing meanwhile.
          if (latest.current === snapshot) {
            latest.current = saved
            setModules(saved)
          }
          setSaveError(null)
          setSaveState('saved')
        } catch (err) {
          setSaveError(
            err instanceof Error ? err.message : 'Could not save your changes.',
          )
          setSaveState('error')
        }
      }
    } finally {
      inFlight.current = false
    }
  }, [courseId, saveModules])

  // Hide the "Saved" tick after a moment.
  useEffect(() => {
    if (saveState !== 'saved') return
    const t = window.setTimeout(() => setSaveState('idle'), 1500)
    return () => window.clearTimeout(t)
  }, [saveState])

  // Don't lose edits made just before leaving the page.
  useEffect(() => {
    return () => {
      window.clearTimeout(timer.current)
      if (dirty.current) void flush()
    }
  }, [flush])

  function persist(next: Module[]) {
    latest.current = next
    setModules(next)
    dirty.current = true
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => void flush(), SAVE_DELAY_MS)
  }

  function retrySave() {
    dirty.current = true
    void flush()
  }

  /** Compute the next unused module order — avoids collisions after deletes. */
  function nextModuleOrder(list: Module[]): number {
    return list.reduce((max, m) => Math.max(max, m.order), 0) + 1
  }

  function addModule() {
    const base = latest.current
    const order = nextModuleOrder(base)
    const next: Module = {
      id: tempId('m'),
      courseId,
      title: `Module ${order}`,
      order,
      lessons: [],
    }
    persist([...base, next])
  }

  function updateModule(moduleId: string, patch: Partial<Module>) {
    persist(
      latest.current.map((m) => (m.id === moduleId ? { ...m, ...patch } : m)),
    )
  }

  function deleteModule(moduleId: string) {
    persist(
      latest.current
        .filter((m) => m.id !== moduleId)
        .map((m, i) => ({ ...m, order: i + 1 })),
    )
  }

  function addLesson(
    moduleId: string,
    input: {
      title: string
      durationMinutes: number
      videoUrl: string
      description: string
      isPreview: boolean
    },
  ) {
    persist(
      latest.current.map((m) => {
        if (m.id !== moduleId) return m
        const lesson: Lesson = {
          id: tempId('l'),
          title: input.title,
          durationMinutes: input.durationMinutes,
          isPreview: input.isPreview,
          description: input.description,
          videoUrl: input.videoUrl || undefined,
          externalVideoUrl: input.videoUrl,
          hasVideo: Boolean(input.videoUrl),
          ...(input.videoUrl ? { videoSource: 'external' as const } : {}),
          resources: [],
        }
        return { ...m, lessons: [...m.lessons, lesson] }
      }),
    )
  }

  function updateLesson(
    moduleId: string,
    lessonId: string,
    patch: Partial<Lesson>,
  ) {
    persist(
      latest.current.map((m) =>
        m.id === moduleId
          ? {
              ...m,
              lessons: m.lessons.map((l) =>
                l.id === lessonId ? { ...l, ...patch } : l,
              ),
            }
          : m,
      ),
    )
  }

  function deleteLesson(moduleId: string, lessonId: string) {
    persist(
      latest.current.map((m) =>
        m.id === moduleId
          ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) }
          : m,
      ),
    )
  }

  function moveLesson(
    moduleId: string,
    lessonId: string,
    direction: 'up' | 'down',
  ) {
    persist(
      latest.current.map((m) => {
        if (m.id !== moduleId) return m
        const idx = m.lessons.findIndex((l) => l.id === lessonId)
        if (idx === -1) return m
        const target = direction === 'up' ? idx - 1 : idx + 1
        if (target < 0 || target >= m.lessons.length) return m
        const lessons = [...m.lessons]
        ;[lessons[idx], lessons[target]] = [lessons[target], lessons[idx]]
        return { ...m, lessons }
      }),
    )
  }

  /** A video was uploaded or removed: take over the server's version of that lesson. */
  function applyServerLesson(
    moduleId: string,
    serverLesson: Lesson,
    updatedCourse: Course,
  ) {
    const next = latest.current.map((m) =>
      m.id !== moduleId
        ? m
        : {
            ...m,
            lessons: m.lessons.map((l) =>
              l.id !== serverLesson.id
                ? l
                : {
                    ...l,
                    durationMinutes: serverLesson.durationMinutes,
                    hasVideo: serverLesson.hasVideo,
                    videoDurationSeconds: serverLesson.videoDurationSeconds,
                    videoUrl: serverLesson.videoUrl,
                    externalVideoUrl: serverLesson.externalVideoUrl,
                    videoSource: serverLesson.videoSource,
                  },
            ),
          },
    )
    // Not a curriculum edit, so nothing needs saving.
    latest.current = next
    setModules(next)
    syncCourse(updatedCourse)
  }

  /** A quiz was created or deleted: it is already saved on the server, so nothing to save. */
  function applyModuleQuiz(moduleId: string, quizId: string | undefined) {
    const next = latest.current.map((m) => (m.id === moduleId ? { ...m, quizId } : m))
    latest.current = next
    setModules(next)
  }

  const totalLessons = modules.reduce((s, m) => s + m.lessons.length, 0)
  const totalMinutes = modules.reduce(
    (s, m) => s + m.lessons.reduce((ss, l) => ss + l.durationMinutes, 0),
    0,
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            to="/instructor/courses"
            className="btn btn-ghost btn-sm gap-2"
          >
            <FiArrowLeft /> Back to my courses
          </Link>
          <h1 className="mt-3 flex flex-wrap items-center gap-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
            {course.title}
            <CourseStatusBadge course={course} />
          </h1>
          <p className="mt-2 text-base-content/60">
            {modules.length} modules · {totalLessons} lessons ·{' '}
            {formatTotalDuration(totalMinutes)} total
            {course.status !== 'published' &&
              (totalLessons === 0
                ? ' · Add at least one lesson to publish this draft.'
                : ' · This draft is private until you publish it.')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {saveState === 'saving' && (
            <span className="text-sm text-base-content/60">Saving…</span>
          )}
          {saveState === 'saved' && (
            <span className="text-sm text-success font-medium">✓ Saved</span>
          )}
          {saveState === 'error' && (
            <button
              type="button"
              className="btn btn-error btn-sm"
              onClick={retrySave}
            >
              Not saved — retry
            </button>
          )}
          <Link
            to={`/courses/${course.id}`}
            className="btn btn-outline btn-sm"
          >
            Preview
          </Link>
          <CoursePublishButton
            course={course}
            lessonCount={totalLessons}
            onSetStatus={onSetStatus}
          />
        </div>
      </div>

      {saveState === 'error' && saveError && (
        <div role="alert" className="alert alert-error py-3 text-sm">
          {saveError}
        </div>
      )}

      {/* Modules */}
      {modules.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-base-300 bg-base-200 p-10 text-center">
          <h2 className="text-xl font-bold">No modules yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-base-content/70">
            A course is made of modules. Each module contains lessons. Start
            by creating your first module.
          </p>
          <button
            type="button"
            className="btn btn-primary mt-6"
            onClick={addModule}
          >
            <FiPlus /> Add first module
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {modules.map((m) => (
            <BuilderModuleCard
              key={m.id}
              module={m}
              onUpdate={(patch) => updateModule(m.id, patch)}
              onDelete={() => deleteModule(m.id)}
              onAddLesson={(input) => addLesson(m.id, input)}
              onUpdateLesson={(lessonId, patch) =>
                updateLesson(m.id, lessonId, patch)
              }
              onDeleteLesson={(lessonId) => deleteLesson(m.id, lessonId)}
              onMoveLesson={(lessonId, dir) =>
                moveLesson(m.id, lessonId, dir)
              }
              onVideoChanged={(lesson, updatedCourse) =>
                applyServerLesson(m.id, lesson, updatedCourse)
              }
              onQuizChanged={(quizId) => applyModuleQuiz(m.id, quizId)}
            />
          ))}

          <button
            type="button"
            onClick={addModule}
            className="btn btn-outline btn-block"
          >
            <FiPlus /> Add module
          </button>
        </div>
      )}
    </div>
  )
}
