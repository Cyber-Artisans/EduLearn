import { useState } from 'react'
import { LessonSidebarModule } from './LessonSidebarModule'
import type { Module } from '../../types/lesson'

interface LessonSidebarProps {
  modules: Module[]
  currentLessonId: string | null
  completedSet: Set<string>
  progressPercent: number
  onSelectLesson: (lessonId: string) => void
}

export function LessonSidebar({
  modules,
  currentLessonId,
  completedSet,
  progressPercent,
  onSelectLesson,
}: LessonSidebarProps) {
  // Open the module that contains the current lesson by default.
  const [openModules, setOpenModules] = useState<Set<string>>(() => {
    const set = new Set<string>()
    for (const mod of modules) {
      if (mod.lessons.some((l) => l.id === currentLessonId)) set.add(mod.id)
    }
    if (set.size === 0 && modules[0]) set.add(modules[0].id)
    return set
  })

  // The module containing the current lesson is always open (derived from
  // currentLessonId, not state), so the highlight follows navigation —
  // including auto-advance — instead of lagging in a collapsed module.
  // Explicitly closing it is remembered for that lesson only.
  const currentModuleId =
    modules.find((mod) => mod.lessons.some((l) => l.id === currentLessonId))
      ?.id ?? null
  const [dismissedLessonId, setDismissedLessonId] = useState<string | null>(
    null,
  )

  function isModuleOpen(moduleId: string): boolean {
    if (moduleId === currentModuleId) {
      return dismissedLessonId !== currentLessonId
    }
    return openModules.has(moduleId)
  }

  function toggleModule(id: string) {
    if (isModuleOpen(id)) {
      if (id === currentModuleId) setDismissedLessonId(currentLessonId)
      setOpenModules((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    } else {
      if (id === currentModuleId) setDismissedLessonId(null)
      setOpenModules((prev) => new Set(prev).add(id))
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-base-300 p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-base-content/70 mb-2">
          Course progress
        </p>
        <div className="flex items-center gap-3">
          <progress
            className="progress progress-primary flex-1"
            value={progressPercent}
            max={100}
            aria-label={`Course progress ${progressPercent}%`}
          />
          <span className="text-sm font-semibold text-primary tabular-nums">
            {progressPercent}%
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {modules.map((mod) => (
          <LessonSidebarModule
            key={mod.id}
            module={mod}
            isOpen={isModuleOpen(mod.id)}
            onToggle={() => toggleModule(mod.id)}
            currentLessonId={currentLessonId}
            completedSet={completedSet}
            onSelectLesson={onSelectLesson}
          />
        ))}
      </div>
    </div>
  )
}