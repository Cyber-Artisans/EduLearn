import { Container } from '../common/Container'
import { Stat } from '../common/Stat'
import { useStats } from '../../hooks/useStats'

/**
 * Real platform counts from GET /stats. While loading we show skeletons;
 * if the request fails the section hides rather than showing invented
 * or zeroed numbers.
 */
export function Statistics() {
  const { stats, isLoading, error } = useStats()

  if (error || (!isLoading && !stats)) return null

  return (
    <section className="section-y bg-neutral text-neutral-content">
      <Container>
        {isLoading || !stats ? (
          <div
            className="grid grid-cols-2 lg:grid-cols-4 gap-8"
            aria-label="Loading statistics"
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-3">
                <div className="skeleton h-12 w-24" />
                <div className="skeleton h-4 w-32" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <Stat value={stats.students} label="Students learning" />
            <Stat value={stats.courses} label="Published courses" />
            <Stat value={stats.instructors} label="Professional instructors" />
            <Stat value={stats.lessonsAvailable ?? stats.lessonsCompleted} label="Lessons available" />
          </div>
        )}
      </Container>
    </section>
  )
}
