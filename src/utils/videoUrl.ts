/**
 * Lesson video links: a YouTube or Vimeo page (played through the provider's
 * embed player), or a direct https MP4/WebM file (played with <video>).
 * Mirrors the backend validator in EduLearn-Server src/utils/videoUrl.ts —
 * keep the two in step.
 */
export const LESSON_VIDEO_URL_MESSAGE =
  'Video URL must be an https YouTube or Vimeo link, or a direct https link to an MP4/WebM file.'

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
  'youtu.be',
])

const VIDEO_ID = /^[A-Za-z0-9_-]{6,20}$/

function youTubeId(url: URL): string | null {
  const host = url.hostname.toLowerCase()
  if (!YOUTUBE_HOSTS.has(host)) return null
  if (host === 'youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0] ?? ''
    return VIDEO_ID.test(id) ? id : null
  }
  if (url.pathname === '/watch') {
    const id = url.searchParams.get('v') ?? ''
    return VIDEO_ID.test(id) ? id : null
  }
  const [kind, id] = url.pathname.split('/').filter(Boolean)
  return (kind === 'embed' || kind === 'shorts' || kind === 'live' || kind === 'v') &&
    VIDEO_ID.test(id ?? '')
    ? id
    : null
}

function vimeoEmbed(url: URL): string | null {
  const host = url.hostname.toLowerCase()
  if (host === 'vimeo.com' || host === 'www.vimeo.com') {
    const [id, hash] = url.pathname.split('/').filter(Boolean)
    if (!/^\d+$/.test(id ?? '')) return null
    // Unlisted videos carry a privacy hash: vimeo.com/<id>/<hash>.
    const query = hash ? `?h=${encodeURIComponent(hash)}` : ''
    return `https://player.vimeo.com/video/${id}${query}`
  }
  if (host === 'player.vimeo.com') {
    const [kind, id] = url.pathname.split('/').filter(Boolean)
    if (kind !== 'video' || !/^\d+$/.test(id ?? '')) return null
    const hash = url.searchParams.get('h')
    return `https://player.vimeo.com/video/${id}${hash ? `?h=${encodeURIComponent(hash)}` : ''}`
  }
  return null
}

export function isValidLessonVideoUrl(value: string): boolean {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }
  if (url.protocol !== 'https:') return false
  if (youTubeId(url) || vimeoEmbed(url)) return true
  return /\.(mp4|webm)$/i.test(url.pathname)
}

/** The YouTube video id for a lesson link, or null for other sources. */
export function youTubeVideoId(value: string): string | null {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return null
  }
  if (url.protocol !== 'https:') return null
  return youTubeId(url)
}

/**
 * The iframe embed URL for a YouTube/Vimeo link, or null when the link is a
 * direct video file (or unrecognised) and should play through <video>.
 * YouTube embeds use the privacy-enhanced nocookie domain with related
 * videos, annotations, and branding reduced as far as the player allows.
 */
export function videoEmbedUrl(value: string, autoplay = false): string | null {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return null
  }
  if (url.protocol !== 'https:') return null
  const yt = youTubeId(url)
  if (yt) {
    const params = new URLSearchParams({
      rel: '0',
      modestbranding: '1',
      iv_load_policy: '3',
      playsinline: '1',
      color: 'white',
    })
    if (autoplay) params.set('autoplay', '1')
    return `https://www.youtube-nocookie.com/embed/${yt}?${params}`
  }
  const vimeo = vimeoEmbed(url)
  if (vimeo && autoplay) {
    return `${vimeo}${vimeo.includes('?') ? '&' : '?'}autoplay=1`
  }
  return vimeo
}
