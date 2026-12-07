import { useEffect, useState } from 'react'
import { quizService } from '../services/quizService'
import type { QuizPrompt } from '../types/quiz'

interface Result {
  quizId: string
  quiz: QuizPrompt | null
  error: string | null
}

/** Loads a quiz for taking: questions only, never the correct answers. */
export function useQuizPrompt(quizId: string | undefined): {
  quiz: QuizPrompt | null
  isLoading: boolean
  error: string | null
} {
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    if (!quizId) return
    let cancelled = false
    quizService
      .getForTaking(quizId)
      .then((quiz) => {
        if (!cancelled) setResult({ quizId, quiz, error: null })
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({
            quizId,
            quiz: null,
            error: err instanceof Error ? err.message : 'Could not load the quiz.',
          })
        }
      })
    return () => {
      cancelled = true
    }
  }, [quizId])

  const current = result && result.quizId === quizId ? result : null

  return {
    quiz: current?.quiz ?? null,
    isLoading: Boolean(quizId) && current === null,
    error: current?.error ?? null,
  }
}
