import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { enrollmentService } from '../services/enrollmentService'
import { computeCourseProgress } from '../utils/courseProgress'
import { createSyncQueue, type SyncHandlers } from '../utils/syncQueue'
<<<<<<< HEAD
=======
import { useAuth } from '../hooks/useAuth'
>>>>>>> origin/Branch-Rafew
import { useCatalog } from '../hooks/useCatalog'
import { useCertificate } from '../hooks/useCertificate'
import type { Enrollment } from '../types/enrollment'
import {
  EnrollmentContext,
  type EnrollmentContextValue,
} from './EnrollmentContext'

interface EnrollmentProviderProps {
  children: ReactNode
  userId: string | null
}

interface State {
  enrollments: Enrollment[]
  /** True once the first load has finished (guests have nothing to load). */
  loadedOnce: boolean
  error: string | null
}

function upsert(list: Enrollment[], next: Enrollment): Enrollment[] {
  return list.some((e) => e.courseId === next.courseId)
    ? list.map((e) => (e.courseId === next.courseId ? next : e))
    : [next, ...list]
}

function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : 'Could not load your courses.'
}

export function EnrollmentProvider({
  children,
  userId,
}: EnrollmentProviderProps) {
<<<<<<< HEAD
  const { getCourse } = useCatalog()
  const { getByCourse, refresh: refreshCertificates } = useCertificate()
=======
  const { user } = useAuth()
  const { getCourse } = useCatalog()
  const { issue: issueCertificate } = useCertificate()
>>>>>>> origin/Branch-Rafew
  const [state, setState] = useState<State>({
    enrollments: [],
    loadedOnce: !userId,
    error: null,
  })

  // The newest list, readable from callbacks without making them change identity.
  const latest = useRef<Enrollment[]>([])
  useEffect(() => {
    latest.current = state.enrollments
  }, [state.enrollments])

  /** Put one enrollment (from the server or an instant estimate) into the list. */
  const applyLocal = useCallback((next: Enrollment) => {
    latest.current = upsert(latest.current, next)
    setState((prev) => ({ ...prev, enrollments: upsert(prev.enrollments, next) }))
  }, [])

  // ---------- load ----------
  useEffect(() => {
    if (!userId) return
    let cancelled = false
    enrollmentService
      .listMine()
      .then((enrollments) => {
        if (!cancelled) setState({ enrollments, loadedOnce: true, error: null })
      })
      .catch((err) => {
        if (!cancelled) {
          setState({ enrollments: [], loadedOnce: true, error: messageOf(err) })
        }
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  const reload = useCallback(async () => {
    try {
      const enrollments = await enrollmentService.listMine()
      setState({ enrollments, loadedOnce: true, error: null })
    } catch (err) {
      setState((prev) => ({ ...prev, loadedOnce: true, error: messageOf(err) }))
    }
  }, [])

<<<<<<< HEAD
=======
  // ---------- certificates (still stored in this browser) ----------
  const issueCertificateFor = useCallback(
    (courseId: string) => {
      if (!userId || !user) return
      const course = getCourse(courseId)
      if (!course) return
      // Safe to repeat: returns the existing certificate if there is one.
      issueCertificate({
        userId,
        studentName: user.name,
        courseId,
        courseName: course.title,
        instructorName: course.instructorName,
      })
    },
    [userId, user, issueCertificate, getCourse],
  )

>>>>>>> origin/Branch-Rafew
  // ---------- background sync of progress ----------
  const handlers = useRef<SyncHandlers<Enrollment>>({
    onIdle: () => {},
    onFailure: () => {},
  })
  useEffect(() => {
    handlers.current = {
      onEach: (server) => {
<<<<<<< HEAD
        // The server issues the certificate when the last lesson is completed.
        if (server.completedAt && !getByCourse(server.courseId)) {
          void refreshCertificates()
        }
=======
        if (server.completedAt) issueCertificateFor(server.courseId)
>>>>>>> origin/Branch-Rafew
      },
      onIdle: (server) => applyLocal(server),
      onFailure: () => {
        void reload()
      },
    }
<<<<<<< HEAD
  }, [getByCourse, refreshCertificates, applyLocal, reload])
=======
  }, [issueCertificateFor, applyLocal, reload])
>>>>>>> origin/Branch-Rafew

  const [queue] = useState(() =>
    createSyncQueue<Enrollment>(() => handlers.current),
  )

  // ---------- actions ----------
  const enroll = useCallback(
    async (courseId: string) => {
      if (!userId) return
      applyLocal(await enrollmentService.enroll(courseId))
    },
    [userId, applyLocal],
  )

  const unenroll = useCallback(
    async (courseId: string) => {
      if (!userId) return
      await enrollmentService.unenroll(courseId)
      latest.current = latest.current.filter((e) => e.courseId !== courseId)
      setState((prev) => ({
        ...prev,
        enrollments: prev.enrollments.filter((e) => e.courseId !== courseId),
      }))
    },
    [userId],
  )

  const isEnrolled = useCallback(
    (courseId: string) =>
      state.enrollments.some((e) => e.courseId === courseId),
    [state.enrollments],
  )

  const getEnrollment = useCallback(
    (courseId: string) =>
      state.enrollments.find((e) => e.courseId === courseId),
    [state.enrollments],
  )

  const markLessonComplete = useCallback(
    (courseId: string, lessonId: string, lessonIds?: string[]) => {
      if (!userId) return
      const current = latest.current.find((e) => e.courseId === courseId)
      if (!current || current.completedLessonIds.includes(lessonId)) return

      const completedLessonIds = [...current.completedLessonIds, lessonId]
      const course = getCourse(courseId)
      const estimate = course
        ? computeCourseProgress(
            course,
            { ...current, completedLessonIds },
            lessonIds,
          ).percent
        : current.progressPercent

      applyLocal({
        ...current,
        completedLessonIds,
        lastLessonId: lessonId,
        progressPercent: estimate,
      })
      void queue.push(() => enrollmentService.completeLesson(courseId, lessonId))
    },
    [userId, getCourse, applyLocal, queue],
  )

  const markLessonIncomplete = useCallback(
    (courseId: string, lessonId: string, lessonIds?: string[]) => {
      if (!userId) return
      const current = latest.current.find((e) => e.courseId === courseId)
      if (!current || !current.completedLessonIds.includes(lessonId)) return

      const completedLessonIds = current.completedLessonIds.filter(
        (id) => id !== lessonId,
      )
      const course = getCourse(courseId)
      const estimate = course
        ? computeCourseProgress(
            course,
            { ...current, completedLessonIds },
            lessonIds,
          ).percent
        : current.progressPercent

      applyLocal({ ...current, completedLessonIds, progressPercent: estimate })
      void queue.push(() =>
        enrollmentService.uncompleteLesson(courseId, lessonId),
      )
    },
    [userId, getCourse, applyLocal, queue],
  )

  const setLastLesson = useCallback(
    (courseId: string, lessonId: string) => {
      if (!userId) return
      const current = latest.current.find((e) => e.courseId === courseId)
      if (!current || current.lastLessonId === lessonId) return

      applyLocal({ ...current, lastLessonId: lessonId })
      void queue.push(() => enrollmentService.setLastLesson(courseId, lessonId))
    },
    [userId, applyLocal, queue],
  )

  const value = useMemo<EnrollmentContextValue>(
    () => ({
      enrollments: state.enrollments,
      isEnrolled,
      getEnrollment,
      enroll,
      unenroll,
      markLessonComplete,
      markLessonIncomplete,
      setLastLesson,
    }),
    [
      state.enrollments,
      isEnrolled,
      getEnrollment,
      enroll,
      unenroll,
      markLessonComplete,
      markLessonIncomplete,
      setLastLesson,
    ],
  )

  // Wait for the first load so no page briefly shows "not enrolled" by mistake.
  if (!state.loadedOnce) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-base-100">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="text-sm text-base-content/60">Loading your courses…</p>
      </div>
    )
  }

  return (
    <EnrollmentContext.Provider value={value}>
      {children}
      {state.error && (
        <div
          role="alert"
          className="alert alert-warning fixed bottom-4 right-4 z-50 w-auto max-w-sm shadow-lg"
        >
          <span className="text-sm">
            Couldn't load your enrollments. {state.error}
          </span>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => void reload()}
          >
            Retry
          </button>
        </div>
      )}
    </EnrollmentContext.Provider>
  )
}
