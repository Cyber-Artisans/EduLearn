import type { Quiz, QuizAttempt, QuizPrompt, QuizSubmission } from '../types/quiz'
import { ApiRequestError, apiRequest } from './apiClient'

/** What an instructor sends when creating or replacing a module's quiz. */
export interface QuizInput {
  title: string
  passingScore: number
  questions: {
    id?: string
    question: string
    options: string[]
    correctIndex: number
    explanation: string
  }[]
}

/** Checks a quiz before sending it, so mistakes are caught with a clear message. */
export function validateQuizInput(input: QuizInput): string | null {
  if (!input.title.trim()) return 'Give the quiz a title.'
  if (
    !Number.isInteger(input.passingScore) ||
    input.passingScore < 1 ||
    input.passingScore > 100
  ) {
    return 'The pass mark must be a whole number from 1 to 100.'
  }
  if (input.questions.length === 0) return 'Add at least one question.'

  for (const [i, q] of input.questions.entries()) {
    const n = i + 1
    if (q.question.trim().length < 3) return `Question ${n}: write the question.`
    if (q.options.length < 2) return `Question ${n}: add at least two options.`
    if (q.options.some((o) => !o.trim())) {
      return `Question ${n}: fill in every option, or remove the empty ones.`
    }
    if (q.correctIndex < 0 || q.correctIndex >= q.options.length) {
      return `Question ${n}: mark the correct option.`
    }
  }
  return null
}

const enc = encodeURIComponent
const quizPath = (courseId: string, moduleId: string) =>
  `/courses/${enc(courseId)}/modules/${enc(moduleId)}/quiz`

export const quizService = {
  // ----- students -----

  /** The questions only. The correct answers are revealed after submitting. */
  async getForTaking(quizId: string): Promise<QuizPrompt> {
    const res = await apiRequest<{ data: { quiz: QuizPrompt } }>(`/quizzes/${enc(quizId)}`)
    return res.data.quiz
  },

  /** The server grades the answers and returns the result with the quiz's answers for review. */
  async submit(quizId: string, answers: number[]): Promise<QuizSubmission> {
    const res = await apiRequest<{ data: QuizSubmission }>(
      `/quizzes/${enc(quizId)}/attempts`,
      { method: 'POST', body: { answers } },
    )
    return res.data
  },

  async listMine(): Promise<QuizAttempt[]> {
    const res = await apiRequest<{ data: { attempts: QuizAttempt[] } }>('/quizzes/attempts/me')
    return res.data.attempts
  },

  // ----- instructors -----

  /** The module's quiz with its answers, or null if it has none yet. */
  async getForEditing(courseId: string, moduleId: string): Promise<Quiz | null> {
    try {
      const res = await apiRequest<{ data: { quiz: Quiz } }>(quizPath(courseId, moduleId))
      return res.data.quiz
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 404) return null
      throw err
    }
  },

  async save(courseId: string, moduleId: string, input: QuizInput): Promise<Quiz> {
    const res = await apiRequest<{ data: { quiz: Quiz } }>(quizPath(courseId, moduleId), {
      method: 'PUT',
      body: input,
    })
    return res.data.quiz
  },

  async remove(courseId: string, moduleId: string): Promise<void> {
    await apiRequest(quizPath(courseId, moduleId), { method: 'DELETE' })
  },
}
