import { useEffect, useState } from 'react'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'
import { Rating } from '../common/Rating'
import { Avatar } from '../common/Avatar'
import { reviewService } from '../../services/reviewService'
import type { Testimonial } from '../../types/testimonial'

/** Homepage testimonials are real featured course reviews from the API. */
export function Testimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    reviewService
      .listFeatured(6)
      .then((reviews) => {
        if (cancelled) return
        // Belt-and-braces dedupe (the API dedupes too): the same person
        // posting the same words on several courses should appear once.
        const seen = new Set<string>()
        const unique = reviews.filter((r) => {
          const key = `${r.userName.trim().toLowerCase()}|${(r.body || r.title)
            .trim()
            .toLowerCase()}`
          if (seen.has(key)) return false
          seen.add(key)
          return true
        })
        setTestimonials(
          unique.map((r) => ({
            id: r.id,
            name: r.userName,
            role: `Student · ${r.courseTitle}`,
            avatar: r.userAvatar,
            rating: r.rating,
            review: r.body || r.title,
          })),
        )
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // No invented quotes: hide the section until real reviews exist.
  if (failed || (testimonials !== null && testimonials.length === 0)) {
    return null
  }

  return (
    <section className="section-y bg-base-200">
      <Container>
        <SectionHeading
          eyebrow="Loved by learners"
          title="What our students say"
          description="Real reviews from learners taking courses on EduLearn."
        />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials === null
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="skeleton h-48 w-full" />
              ))
            : testimonials.map((t) => (
                <figure key={t.id} className="card-edulearn flex flex-col gap-4">
                  <Rating value={t.rating} size="md" showValue={false} />
                  <blockquote className="text-sm text-base-content/80 leading-relaxed flex-1">
                    "{t.review}"
                  </blockquote>
                  <figcaption className="flex items-center gap-3 pt-2 border-t border-base-300">
                    <Avatar
                      name={t.name}
                      src={t.avatar}
                      className="h-10 w-10 rounded-full"
                    />
                    <div>
                      <p className="font-bold text-sm">{t.name}</p>
                      <p className="text-xs text-base-content/60">{t.role}</p>
                    </div>
                  </figcaption>
                </figure>
              ))}
        </div>
      </Container>
    </section>
  )
}
