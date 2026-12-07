import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { quizService } from '../services/quizService'
import type { QuizAttempt, QuizSubmission } from '../types/quiz'
import { QuizContext, type QuizContextValue } from './QuizContext'

interface QuizProviderProps {
  children: ReactNode
  userId: string | null
}

export function QuizProvider({ children, userId }: QuizProviderProps) {
  const [attempts, setAttempts] = useState<QuizAttempt[]>([])

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    quizService
      .listMine()
      .then((list) => {
        if (!cancelled) setAttempts(list)
      })
      .catch(() => {
        // Past attempts are a nice extra; the quiz itself still works without them.
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  const submitQuiz = useCallback(
    async (quizId: string, answers: number[]): Promise<QuizSubmission> => {
      const submission = await quizService.submit(quizId, answers)
      setAttempts((prev) => [submission.attempt, ...prev])
      return submission
    },
    [],
  )

  const getLatest = useCallback(
    (quizId: string) => attempts.find((a) => a.quizId === quizId),
    [attempts],
  )

  const getBestScore = useCallback(
    (quizId: string) =>
      attempts
        .filter((a) => a.quizId === quizId)
        .reduce((max, a) => Math.max(max, a.score), 0),
    [attempts],
  )

  const value = useMemo<QuizContextValue>(
    () => ({ attempts, getLatest, getBestScore, submitQuiz }),
    [attempts, getLatest, getBestScore, submitQuiz],
  )

  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>
}
