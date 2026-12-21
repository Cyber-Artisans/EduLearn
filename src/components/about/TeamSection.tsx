import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'
import { useContent } from '../../hooks/useContent'
import { Avatar } from '../common/Avatar'

export function TeamSection() {
  const { content, isLoading, error } = useContent()
  const team = content?.team ?? []

  // Hide rather than invent people when content is unavailable.
  if (error || (!isLoading && team.length === 0)) return null

  return (
    <section className="section-y bg-base-200">
      <Container>
        <SectionHeading
          eyebrow="The team"
          title="People behind EduLearn"
          description="A small, opinionated team of engineers, designers, and educators."
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="skeleton h-64 w-full" />
              ))
            : team.map((member) => (
                <div key={member.id} className="card-edulearn text-center">
                  <Avatar
                    name={member.name}
                    src={member.avatar}
                    className="mx-auto h-24 w-24 rounded-full ring-4 ring-primary/20"
                    textClassName="text-3xl"
                  />
                  <h3 className="mt-4 text-lg font-bold">{member.name}</h3>
                  <p className="text-sm text-primary font-medium mt-0.5">
                    {member.role}
                  </p>
                  <p className="mt-3 text-sm text-base-content/70">
                    {member.bio}
                  </p>
                  {member.socials && member.socials.length > 0 && (
                    <p className="mt-3 flex justify-center gap-3 text-sm">
                      {member.socials.map((social) => (
                        <a
                          key={social.label}
                          href={social.url}
                          target="_blank"
                          rel="noreferrer"
                          className="link link-primary font-medium"
                        >
                          {social.label}
                        </a>
                      ))}
                    </p>
                  )}
                </div>
              ))}
        </div>
      </Container>
    </section>
  )
}
