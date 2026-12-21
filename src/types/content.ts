/** Editorial content served by GET /content (team page, FAQs). */
export interface TeamMember {
  id: string
  name: string
  role: string
  avatar: string
  bio: string
  socials?: { label: string; url: string }[]
}

export interface FAQ {
  id: string
  question: string
  answer: string
}

export interface SiteContent {
  team: TeamMember[]
  faqs: FAQ[]
}
