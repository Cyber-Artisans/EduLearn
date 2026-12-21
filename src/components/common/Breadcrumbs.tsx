import { Link } from 'react-router-dom'
import { FiChevronRight } from 'react-icons/fi'

export interface Crumb {
  label: string
  to?: string
}

interface BreadcrumbsProps {
  items: Crumb[]
  /** 'onDark' for breadcrumbs sitting on a dark (neutral) background. */
  tone?: 'default' | 'onDark'
}

export function Breadcrumbs({ items, tone = 'default' }: BreadcrumbsProps) {
  const linkClass =
    tone === 'onDark'
      ? 'text-neutral-content/75 hover:text-neutral-content transition-colors'
      : 'text-base-content/60 hover:text-primary transition-colors'
  const currentClass =
    tone === 'onDark'
      ? 'font-semibold text-neutral-content'
      : 'font-semibold text-base-content'
  const mutedClass =
    tone === 'onDark' ? 'text-neutral-content/75' : 'text-base-content/60'
  const chevronClass =
    tone === 'onDark'
      ? 'h-3.5 w-3.5 text-neutral-content/50'
      : 'h-3.5 w-3.5 text-base-content/40'
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex items-center gap-1 flex-wrap">
        {items.map((crumb, i) => {
          const last = i === items.length - 1
          return (
            <li key={`${crumb.label}-${i}`} className="flex items-center gap-1">
              {crumb.to && !last ? (
                <Link
                  to={crumb.to}
                  className={linkClass}
                >
                  {crumb.label}
                </Link>
              ) : (
                <span
                  className={last ? currentClass : mutedClass}
                  aria-current={last ? 'page' : undefined}
                >
                  {crumb.label}
                </span>
              )}
              {!last && (
                <FiChevronRight className={chevronClass} />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}