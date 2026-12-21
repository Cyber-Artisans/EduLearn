import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'
import { useContent } from '../../hooks/useContent'

export function FAQAccordion() {
  const { content, isLoading, error } = useContent()
  const faqs = content?.faqs ?? []

  if (error || (!isLoading && faqs.length === 0)) return null

  return (
    <section className="section-y bg-base-100">
      <Container className="max-w-3xl">
        <SectionHeading
          eyebrow="FAQ"
          title="Frequently asked questions"
          description="Quick answers to the most common questions we receive."
        />
        <div className="space-y-3">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="skeleton h-14 w-full" />
              ))
            : faqs.map((faq, idx) => (
                <div
                  key={faq.id}
                  className="collapse collapse-arrow border border-base-300 rounded-xl bg-base-100"
                >
                  <input
                    type="checkbox"
                    defaultChecked={idx === 0}
                    aria-label={`Toggle ${faq.question}`}
                  />
                  <div className="collapse-title font-semibold">
                    {faq.question}
                  </div>
                  <div className="collapse-content">
                    <p className="text-sm text-base-content/70">{faq.answer}</p>
                  </div>
                </div>
              ))}
        </div>
      </Container>
    </section>
  )
}
