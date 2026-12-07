export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

/** A question as a student sees it before submitting: no answer and no explanation. */
export type QuizQuestionPrompt = Omit<QuizQuestion, 'correctIndex' | 'explanation'>

export interface Quiz {
  id: string
  courseId: string
  moduleId: string
  moduleOrder: number
  title: string
  questions: QuizQuestion[]
  passingScore: number // percent 0-100
}

/** The quiz as a student receives it for taking (the answers stay on the server). */
export interface QuizPrompt extends Omit<Quiz, 'questions'> {
  questions: QuizQuestionPrompt[]
}

export interface QuizAttempt {
  id: string
  quizId: string
  userId: string
  answers: number[] // index per question, -1 for unanswered
  score: number // percent 0-100
  passed: boolean
  attemptedAt: string
}

/** What the server returns after grading: the attempt, plus the quiz with its answers for review. */
export interface QuizSubmission {
  attempt: QuizAttempt
  quiz: Quiz
}
