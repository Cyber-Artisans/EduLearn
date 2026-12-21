import { FiArrowLeft, FiArrowRight, FiCheck, FiRotateCcw } from 'react-icons/fi'

interface LessonNavProps {
    isCompleted: boolean
    hasPrev: boolean
    hasNext: boolean
    onPrev: () => void
    onNext: () => void
    onToggleComplete: () => void
}

export function LessonNav({
    isCompleted,
    hasPrev,
    hasNext,
    onPrev,
    onNext,
    onToggleComplete,
}: LessonNavProps) {
    return (
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-base-300 pt-6">
            <div className="flex gap-2">
                <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={onPrev}
                    disabled={!hasPrev}
                >
                    <FiArrowLeft /> Previous
                </button>
                <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={onNext}
                    disabled={!hasNext}
                >
                    Next <FiArrowRight />
                </button>
            </div>

            <button
                type="button"
                onClick={onToggleComplete}
                className={`btn font-semibold ${isCompleted
                        ? 'btn-outline border-emerald-700 text-emerald-800 hover:border-emerald-800 hover:bg-emerald-700 hover:text-white focus-visible:bg-emerald-700 focus-visible:text-white dark:border-emerald-400 dark:text-emerald-300 dark:hover:bg-emerald-400 dark:hover:text-emerald-950 dark:focus-visible:bg-emerald-400 dark:focus-visible:text-emerald-950'
                        : 'border-emerald-700 bg-emerald-700 text-white hover:border-emerald-800 hover:bg-emerald-800 focus-visible:bg-emerald-800 active:bg-emerald-900 dark:border-emerald-500 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400 dark:focus-visible:bg-emerald-400'
                    }`}
            >
                {isCompleted ? (
                    <>
                        <FiRotateCcw /> Mark as Incomplete
                    </>
                ) : (
                    <>
                        <FiCheck /> Mark as Complete
                    </>
                )}
            </button>
        </div>
    )
}