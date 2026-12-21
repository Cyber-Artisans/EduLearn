import type {
  FeaturedReview,
  Review,
  ReviewSummary,
} from '../types/review'
import { apiRequest } from './apiClient'

const enc = encodeURIComponent

export interface CourseReviews {
  reviews: Review[]
  summary: ReviewSummary
}

export interface ReviewInput {
  rating: number
  title: string
  body: string
}

export const reviewService = {
  /** All reviews for one course (id or slug), newest first, with the aggregate. */
  async listForCourse(courseIdOrSlug: string): Promise<CourseReviews> {
    const res = await apiRequest<{ data: CourseReviews }>(
      `/courses/${enc(courseIdOrSlug)}/reviews`,
      { auth: false },
    )
    return res.data
  },

  /**
   * Create or update the logged-in student's own review.
   * The server only allows this for enrolled students (403 otherwise).
   */
  async upsert(courseIdOrSlug: string, input: ReviewInput): Promise<Review> {
    const res = await apiRequest<{ data: { review: Review } }>(
      `/courses/${enc(courseIdOrSlug)}/reviews`,
      { method: 'POST', body: input },
    )
    return res.data.review
  },

  /** Highest-rated recent reviews across courses, for the homepage. */
  async listFeatured(limit = 6): Promise<FeaturedReview[]> {
    const res = await apiRequest<{ data: { reviews: FeaturedReview[] } }>(
      `/reviews/featured?limit=${limit}`,
      { auth: false },
    )
    return res.data.reviews
  },
}
