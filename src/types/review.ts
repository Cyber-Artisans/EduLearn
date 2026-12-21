/** A student review of a course, as returned by the backend. */
export interface Review {
  id: string
  courseId: string
  userName: string
  userAvatar: string
  rating: number
  title: string
  body: string
  helpfulCount: number
  createdAt: string
}

/** A review picked for the homepage, with the course it belongs to. */
export interface FeaturedReview extends Review {
  courseTitle: string
  courseSlug: string
}

export interface ReviewSummary {
  average: number
  count: number
}
