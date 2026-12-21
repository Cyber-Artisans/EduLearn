import { useEffect, useState } from 'react'
import { FiPlus, FiTrash2, FiX } from 'react-icons/fi'
import {
  quizService,
  validateQuizInput,
  type QuizInput,
} from '../../services/quizService'

interface Draft {
  /** Set for questions that already exist on the server. */
  id?: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

const MIN_OPTIONS = 2
const MAX_OPTIONS = 6

function blankQuestion(): Draft {
  return { question: '', options: ['', '', '', ''], correctIndex: 0, explanation: '' }
}

interface QuizEditorModalProps {
  courseId: string
  moduleId: string
  moduleTitle: string
  /** True if the module already has a quiz to load. */
  hasQuiz: boolean
  onClose: () => void
  onSaved: (quizId: string) => void
  onDeleted: () => void
}

export function QuizEditorModal({
  courseId,
  moduleId,
  moduleTitle,
  hasQuiz,
  onClose,
  onSaved,
  onDeleted,
}: QuizEditorModalProps) {
  const [loading, setLoading] = useState(hasQuiz)
  const [title, setTitle] = useState('Module quiz')
  const [passingScore, setPassingScore] = useState(70)
  const [questions, setQuestions] = useState<Draft[]>(() =>
    hasQuiz ? [] : [blankQuestion()],
  )
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  // Load the existing quiz (with its answers) for editing.
  useEffect(() => {
    if (!hasQuiz) return
    let cancelled = false
    quizService
      .getForEditing(courseId, moduleId)
      .then((quiz) => {
        if (cancelled) return
        if (quiz) {
          setTitle(quiz.title)
          setPassingScore(quiz.passingScore)
          setQuestions(
            quiz.questions.map((q) => ({
              id: q.id,
              question: q.question,
              options: q.options,
              correctIndex: q.correctIndex,
              explanation: q.explanation,
            })),
          )
        } else {
          setQuestions([blankQuestion()])
        }
        setLoading(false)
      })
      .catch((err) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Could not load the quiz.')
        setQuestions([blankQuestion()])
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [hasQuiz, courseId, moduleId])

  function updateQuestion(index: number, patch: Partial<Draft>) {
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, ...patch } : q)))
  }

  function updateOption(qi: number, oi: number, value: string) {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qi ? { ...q, options: q.options.map((o, j) => (j === oi ? value : o)) } : q,
      ),
    )
  }

  function addOption(qi: number) {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qi && q.options.length < MAX_OPTIONS
          ? { ...q, options: [...q.options, ''] }
          : q,
      ),
    )
  }

  function removeOption(qi: number, oi: number) {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qi || q.options.length <= MIN_OPTIONS) return q
        // Keep the "correct" mark on the same option, or fall back to the first.
        const correctIndex =
          oi === q.correctIndex ? 0 : oi < q.correctIndex ? q.correctIndex - 1 : q.correctIndex
        return { ...q, options: q.options.filter((_, j) => j !== oi), correctIndex }
      }),
    )
  }

  async function save() {
    const input: QuizInput = {
      title: title.trim(),
      passingScore,
      questions: questions.map((q) => ({
        id: q.id,
        question: q.question.trim(),
        options: q.options.map((o) => o.trim()),
        correctIndex: q.correctIndex,
        explanation: q.explanation.trim(),
      })),
    }
    const problem = validateQuizInput(input)
    if (problem) {
      setError(problem)
      return
    }

    setBusy(true)
    setError(null)
    try {
      const quiz = await quizService.save(courseId, moduleId, input)
      onSaved(quiz.id)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the quiz.')
      setBusy(false)
    }
  }

  async function remove() {
    setBusy(true)
    setError(null)
    try {
      await quizService.remove(courseId, moduleId)
      onDeleted()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the quiz.')
      setBusy(false)
    }
  }

  return (
    <div className="modal modal-open" role="dialog" aria-modal="true" aria-label="Quiz editor">
      <div className="modal-box max-w-3xl max-h-[88vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold">
              {hasQuiz ? 'Edit quiz' : 'Add a quiz'}
            </h3>
            <p className="text-sm text-base-content/60">{moduleTitle}</p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-circle"
            onClick={onClose}
            aria-label="Close"
          >
            <FiX />
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : (
          <div className="mt-5 space-y-6">
            <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
              <label className="form-control">
                <span className="label-text mb-1 text-sm font-medium">Quiz title</span>
                <input
                  type="text"
                  className="input input-bordered"
                  value={title}
                  maxLength={100}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
              <label className="form-control">
                <span className="label-text mb-1 text-sm font-medium">Pass mark (%)</span>
                <input
                  type="number"
                  className="input input-bordered"
                  min={1}
                  max={100}
                  value={passingScore}
                  onChange={(e) => setPassingScore(Number(e.target.value))}
                />
              </label>
            </div>

            <ol className="space-y-5">
              {questions.map((q, qi) => (
                <li key={qi} className="rounded-2xl border border-base-300 p-4">
                  <div className="flex items-start gap-3">
                    <span className="mt-2 text-sm font-bold text-base-content/50">
                      {qi + 1}.
                    </span>
                    <div className="flex-1 space-y-3">
                      <input
                        type="text"
                        className="input input-bordered w-full"
                        placeholder="Type the question"
                        value={q.question}
                        maxLength={300}
                        onChange={(e) => updateQuestion(qi, { question: e.target.value })}
                        aria-label={`Question ${qi + 1}`}
                      />

                      <div className="space-y-2">
                        <p className="text-xs text-base-content/60">
                          Options. Select the circle next to the correct answer.
                        </p>
                        {q.options.map((opt, oi) => (
                          <div key={oi} className="flex items-center gap-2">
                            <input
                              type="radio"
                              className="radio radio-success radio-sm"
                              name={`correct-${qi}`}
                              checked={q.correctIndex === oi}
                              onChange={() => updateQuestion(qi, { correctIndex: oi })}
                              aria-label={`Mark option ${oi + 1} as correct`}
                            />
                            <input
                              type="text"
                              className="input input-bordered input-sm flex-1"
                              placeholder={`Option ${oi + 1}`}
                              value={opt}
                              maxLength={200}
                              onChange={(e) => updateOption(qi, oi, e.target.value)}
                              aria-label={`Question ${qi + 1} option ${oi + 1}`}
                            />
                            <button
                              type="button"
                              className="btn btn-ghost btn-xs btn-circle"
                              onClick={() => removeOption(qi, oi)}
                              disabled={q.options.length <= MIN_OPTIONS}
                              aria-label={`Remove option ${oi + 1}`}
                            >
                              <FiX />
                            </button>
                          </div>
                        ))}
                        {q.options.length < MAX_OPTIONS && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-xs"
                            onClick={() => addOption(qi)}
                          >
                            <FiPlus /> Add option
                          </button>
                        )}
                      </div>

                      <input
                        type="text"
                        className="input input-bordered input-sm w-full"
                        placeholder="Explanation shown after the quiz (optional)"
                        value={q.explanation}
                        maxLength={500}
                        onChange={(e) => updateQuestion(qi, { explanation: e.target.value })}
                        aria-label={`Question ${qi + 1} explanation`}
                      />
                    </div>

                    <button
                      type="button"
                      className="btn btn-ghost btn-xs btn-circle text-error"
                      onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qi))}
                      disabled={questions.length <= 1}
                      aria-label={`Delete question ${qi + 1}`}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </li>
              ))}
            </ol>

            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setQuestions((prev) => [...prev, blankQuestion()])}
              disabled={questions.length >= 50}
            >
              <FiPlus /> Add question
            </button>

            {error && (
              <div role="alert" className="alert alert-error py-3 text-sm">
                {error}
              </div>
            )}
          </div>
        )}

        <div className="modal-action items-center sticky bottom-0 z-10 -mx-6 -mb-6 bg-base-100 px-6 py-4">
          {hasQuiz &&
            !loading &&
            (confirmDelete ? (
              <>
                <span className="mr-auto text-sm text-base-content/70">
                  Delete this quiz and all attempts?
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setConfirmDelete(false)}
                  disabled={busy}
                >
                  Keep
                </button>
                <button
                  type="button"
                  className="btn btn-error btn-sm"
                  onClick={() => void remove()}
                  disabled={busy}
                >
                  Delete quiz
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-ghost btn-sm mr-auto text-error"
                onClick={() => setConfirmDelete(true)}
                disabled={busy}
              >
                <FiTrash2 /> Delete quiz
              </button>
            ))}

          {!confirmDelete && (
            <>
              <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void save()}
                disabled={busy || loading}
              >
                {busy ? 'Saving…' : 'Save quiz'}
              </button>
            </>
          )}
        </div>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={busy ? undefined : onClose} />
    </div>
  )
}
