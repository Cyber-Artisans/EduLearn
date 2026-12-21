import { Link } from 'react-router-dom'
import { Container } from '../../components/common/Container'

interface LegalSection {
  heading: string
  body: string[]
}

function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string
  intro: string
  sections: LegalSection[]
}) {
  return (
    <Container className="py-12 md:py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
          {title}
        </h1>
        <p className="mt-4 text-base-content/70">{intro}</p>

        <div className="mt-10 space-y-8">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-bold">{section.heading}</h2>
              {section.body.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-2 text-sm leading-relaxed text-base-content/80"
                >
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>

        <p className="mt-12 border-t border-base-300 pt-6 text-sm text-base-content/60">
          Questions about this page?{' '}
          <Link to="/contact" className="link link-primary font-medium">
            Contact us
          </Link>
          .
        </p>
      </div>
    </Container>
  )
}

const DEMO_NOTE =
  'EduLearn is a demo learning platform built for learning and portfolio purposes. It is not a commercial service, and this page is a plain-language summary for demo users rather than a formal legal agreement.'

export function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      intro={DEMO_NOTE}
      sections={[
        {
          heading: 'Using EduLearn',
          body: [
            'You can browse courses without an account. Creating an account lets you enroll in courses, track lesson progress, take quizzes, earn certificates, and write reviews.',
            'Please use the platform respectfully: do not attempt to disrupt the service, access other users\u2019 accounts, or post content that is abusive, misleading, or infringes someone else\u2019s rights.',
          ],
        },
        {
          heading: 'Accounts',
          body: [
            'You are responsible for keeping your login details to yourself and for activity that happens under your account. Use an email address you control, and let us know through the contact page if you believe your account has been used without your permission.',
          ],
        },
        {
          heading: 'Courses and content',
          body: [
            'Course titles, descriptions, lessons, and quizzes are provided for learning on this platform. Some lessons include short preview videos rather than full recordings; where that is the case, the lesson is labelled as a preview.',
            'Instructors are responsible for the content they publish. Course availability, prices shown, and content may change or be removed at any time, especially while the platform is in demo form.',
          ],
        },
        {
          heading: 'Payments',
          body: [
            'EduLearn does not process real payments. Any prices shown are illustrative, and enrolling in a course on this demo does not create a purchase or a billing relationship.',
          ],
        },
        {
          heading: 'Certificates',
          body: [
            'Certificates are issued by the platform when you complete a course and can be verified through their verification link. They are demo credentials and are not accredited qualifications.',
          ],
        },
        {
          heading: 'Availability and changes',
          body: [
            'The demo may be unavailable, reset, or changed without notice, and demo data (including accounts, enrollments, and reviews) may be removed. We may update this page as the project evolves; the version shown here is the current one.',
          ],
        },
      ]}
    />
  )
}

export function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy"
      intro={DEMO_NOTE}
      sections={[
        {
          heading: 'What we store',
          body: [
            'If you create an account, we store the details you provide (such as your name and email address), your role, and an optional bio and avatar link. As you learn, we store your enrollments, completed lessons, quiz attempts, wishlist, reviews, and certificates so the platform can show your progress.',
            'Your browser also keeps small local items, such as your theme preference and sign-in session, so the site works between visits.',
          ],
        },
        {
          heading: 'How it is used',
          body: [
            'Stored information is used to run the platform: signing you in, showing your courses and progress, grading quizzes, issuing certificates, and displaying reviews you choose to post. Reviews and instructor profiles are visible to other visitors, including the name and avatar associated with them.',
          ],
        },
        {
          heading: 'What we do not do',
          body: [
            'We do not sell personal information, and this demo does not process real payments or store payment card details. Please avoid putting sensitive personal information in your bio, reviews, or other public fields.',
          ],
        },
        {
          heading: 'Demo data',
          body: [
            'Because EduLearn is a demo project, data may be reset or deleted as the project is developed, and the service may run on free-tier hosting. Do not rely on it as the only copy of anything important.',
          ],
        },
        {
          heading: 'Your choices',
          body: [
            'You can update your name, bio, and avatar from your profile page at any time. If you would like your demo account or content removed, reach out through the contact page.',
          ],
        },
      ]}
    />
  )
}
