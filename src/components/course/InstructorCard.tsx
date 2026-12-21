import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiUsers, FiVideo, FiStar } from 'react-icons/fi'
import { Avatar } from '../common/Avatar'
import type { Instructor } from '../../types/instructor'

interface InstructorCardProps {
  instructor: Instructor
}

export function InstructorCard({ instructor }: InstructorCardProps) {
  const [bioExpanded, setBioExpanded] = useState(false)
  const bioIsLong = instructor.bio.length > 240

  return (
    <section className="card-edulearn">
      <h2 className="text-2xl font-bold mb-5">Your instructor</h2>

      <div className="flex flex-col sm:flex-row gap-5">
        <Avatar
          name={instructor.name}
          src={instructor.avatar}
          className="h-24 w-24 rounded-2xl"
          textClassName="text-3xl"
        />

        <div className="flex-1 min-w-0 space-y-2">
          <div>
            <h3 className="text-xl font-bold">
              <Link
                to={`/instructors/${instructor.id}`}
                className="hover:text-primary transition-colors"
              >
                {instructor.name}
              </Link>
            </h3>
            <p className="text-sm text-base-content/60">{instructor.headline}</p>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-base-content/70 pt-1">
            <span className="flex items-center gap-1.5">
              <FiStar className="text-accent" />
              {instructor.rating.toFixed(1)} rating
            </span>
            <span className="flex items-center gap-1.5">
              <FiUsers /> {instructor.studentCount.toLocaleString()} students
            </span>
            <span className="flex items-center gap-1.5">
              <FiVideo /> {instructor.courseCount} courses
            </span>
          </div>

          {instructor.bio && (
            <>
              <p
                className={`text-sm text-base-content/70 pt-2 ${
                  bioIsLong && !bioExpanded ? 'line-clamp-3' : ''
                }`}
              >
                {instructor.bio}
              </p>
              {bioIsLong && (
                <button
                  type="button"
                  className="link link-primary text-sm font-medium"
                  aria-expanded={bioExpanded}
                  onClick={() => setBioExpanded((v) => !v)}
                >
                  {bioExpanded ? 'Show less' : 'Show more'}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}