import type { Enrollment } from '../types/enrollment'
import { apiRequest } from './apiClient'

/** An enrollment in one of the logged-in instructor's courses, with the student's name. */
export interface InstructorEnrollment extends Enrollment {
  studentName: string
  studentAvatar: string
}

interface EnrollmentResponse {
  data: { enrollment: Enrollment }
}

const enc = encodeURIComponent

export const enrollmentService = {
  /** The logged-in student's enrollments, with progress calculated by the server. */
  async listMine(): Promise<Enrollment[]> {
    const res = await apiRequest<{ data: { enrollments: Enrollment[] } }>(
      '/enrollments/me',
    )
    return res.data.enrollments
  },

  async enroll(courseId: string): Promise<Enrollment> {
    const res = await apiRequest<EnrollmentResponse>('/enrollments', {
      method: 'POST',
      body: { courseId },
    })
    return res.data.enrollment
  },

  async unenroll(courseId: string): Promise<void> {
    await apiRequest(`/enrollments/${enc(courseId)}`, { method: 'DELETE' })
  },

  async completeLesson(courseId: string, lessonId: string): Promise<Enrollment> {
    const res = await apiRequest<EnrollmentResponse>(
      `/enrollments/${enc(courseId)}/lessons/${enc(lessonId)}/complete`,
      { method: 'POST' },
    )
    return res.data.enrollment
  },

  async uncompleteLesson(courseId: string, lessonId: string): Promise<Enrollment> {
    const res = await apiRequest<EnrollmentResponse>(
      `/enrollments/${enc(courseId)}/lessons/${enc(lessonId)}/complete`,
      { method: 'DELETE' },
    )
    return res.data.enrollment
  },

  async setLastLesson(courseId: string, lessonId: string): Promise<Enrollment> {
    const res = await apiRequest<EnrollmentResponse>(
      `/enrollments/${enc(courseId)}/last-lesson`,
      { method: 'PUT', body: { lessonId } },
    )
    return res.data.enrollment
  },

  /** Everyone enrolled in the instructor's courses, newest first. */
  async listForInstructor(): Promise<InstructorEnrollment[]> {
    const res = await apiRequest<{ data: { enrollments: InstructorEnrollment[] } }>(
      '/enrollments/instructor',
    )
    return res.data.enrollments
  },
}
