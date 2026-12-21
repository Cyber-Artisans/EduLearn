/**
 * Honest duration formatting.
 *
 * Lesson durations come from the API as `durationMinutes` (a number, so a
 * short preview clip can be e.g. 0.25). These helpers render sub-minute
 * values in seconds instead of rounding them up to a misleading "1 min",
 * and keep module/course totals consistent with the per-lesson values.
 */

function trimNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 10) / 10)
}

/** One lesson: "45 sec", "12 min", "1h 5m". */
export function formatLessonDuration(durationMinutes: number): string {
  if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) return '0 sec'
  if (durationMinutes < 1) {
    return `${Math.max(1, Math.round(durationMinutes * 60))} sec`
  }
  const totalSeconds = Math.round(durationMinutes * 60)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  if (hours > 0) return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`
  if (seconds > 0 && minutes < 10) return `${minutes}m ${seconds}s`
  return `${minutes} min`
}

/** A summed total (module or whole curriculum): "3m 20s", "2h 15m total"-ready. */
export function formatTotalDuration(totalMinutes: number): string {
  if (!Number.isFinite(totalMinutes) || totalMinutes <= 0) return '0 sec'
  if (totalMinutes < 1) {
    return `${Math.max(1, Math.round(totalMinutes * 60))} sec`
  }
  const totalSeconds = Math.round(totalMinutes * 60)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  if (hours > 0) return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`
  if (seconds > 0) return `${minutes}m ${seconds}s`
  return `${minutes} min`
}

/**
 * Course-level duration from `durationHours` (also possibly fractional/small
 * for preview-only demo content): "45 sec", "12 min", "2.5 hours".
 */
export function formatCourseDuration(durationHours: number): string {
  if (!Number.isFinite(durationHours) || durationHours <= 0) return '0 min'
  if (durationHours < 1) return formatTotalDuration(durationHours * 60)
  const label = trimNumber(durationHours)
  return `${label} ${durationHours === 1 ? 'hour' : 'hours'}`
}

/** Compact course duration for cards: "12 min", "2.5h". */
export function formatCourseDurationShort(durationHours: number): string {
  if (!Number.isFinite(durationHours) || durationHours <= 0) return '0 min'
  if (durationHours < 1) return formatTotalDuration(durationHours * 60)
  return `${trimNumber(durationHours)}h`
}

/**
 * True when a lesson's video is only a short preview clip rather than a full
 * lesson recording (sub-minute duration), so the UI can label it "Preview".
 */
export function isPreviewDuration(durationMinutes: number): boolean {
  return (
    Number.isFinite(durationMinutes) &&
    durationMinutes > 0 &&
    durationMinutes < 1
  )
}
