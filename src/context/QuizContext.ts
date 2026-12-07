import { createContext } from 'react'
import type { QuizAttempt, QuizSubmission } from '../types/quiz'

export interface QuizContextValue {
  /** Your attempts, newest first. */
  attempts: QuizAttempt[]
  getLatest: (quizId: string) => QuizAttempt | undefined
  getBestScore: (quizId: string) => number
  /** Sends your answers to the server, which grades them. Rejects with a readable message on failure. */
  submitQuiz: (quizId: string, answers: number[]) => Promise<QuizSubmission>
}

export const QuizContext = createContext<QuizContextValue | undefined>(undefined)
