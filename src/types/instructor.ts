export interface Instructor {
  id: string
  name: string
  avatar: string
  headline: string
  bio: string
  courseCount: number
  studentCount: number
  rating: number
  /** Reviews behind the rating; absent on older API responses. */
  ratingCount?: number
  socials?: { label: string; url: string }[]
}