import { useState } from 'react'

interface AvatarProps {
  name: string
  src?: string | null
  /** Sizing / shape classes, e.g. "h-10 w-10 rounded-full". */
  className?: string
  /** Extra classes for the initials fallback text. */
  textClassName?: string
}

/**
 * Hosts that serve stock/placeholder faces rather than a person's own photo.
 * The API historically defaulted new accounts to a pravatar image; showing a
 * stranger's stock photo as "your" avatar is misleading, so those (and any
 * missing/broken image) fall back to initials. A real uploaded/linked avatar
 * is shown as-is.
 */
const STOCK_AVATAR_HOSTS = [
  'i.pravatar.cc',
  'pravatar.cc',
  'randomuser.me',
  'ui-avatars.com',
]

function isStockAvatar(src?: string | null): boolean {
  if (!src || !src.trim()) return true
  try {
    return STOCK_AVATAR_HOSTS.includes(new URL(src).hostname.toLowerCase())
  } catch {
    return true
  }
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function Avatar({
  name,
  src,
  className = 'h-10 w-10 rounded-full',
  textClassName = 'text-sm',
}: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = !isStockAvatar(src) && failedSrc !== src

  if (showImage) {
    return (
      <img
        src={src ?? undefined}
        alt={name}
        onError={() => setFailedSrc(src ?? null)}
        className={`${className} shrink-0 object-cover`}
      />
    )
  }

  return (
    <span
      role="img"
      aria-label={name}
      title={name}
      className={`${className} flex shrink-0 select-none items-center justify-center bg-primary font-bold text-primary-content ${textClassName}`}
    >
      {initialsFor(name)}
    </span>
  )
}
