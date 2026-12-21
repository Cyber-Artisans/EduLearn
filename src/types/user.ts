export type Role = 'student' | 'instructor' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  avatar: string
  role: Role
  bio?: string
  joinedAt: string
  /** Present only for instructors. Links to their public instructor profile. */
  instructorId?: string
}

