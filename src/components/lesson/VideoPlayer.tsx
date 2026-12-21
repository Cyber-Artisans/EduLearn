import { useState } from 'react'
import { FiPlay } from 'react-icons/fi'
import { videoEmbedUrl, youTubeVideoId } from '../../utils/videoUrl'

interface VideoPlayerProps {
  src?: string
  poster?: string
  title: string
}

export function VideoPlayer({ src, poster, title }: VideoPlayerProps) {
  // Which embed the learner has pressed play on; keyed by src so switching
  // lessons returns to the thumbnail facade instead of auto-loading.
  const [playingSrc, setPlayingSrc] = useState<string | null>(null)
  const [thumbFallback, setThumbFallback] = useState<string | null>(null)

  if (!src) {
    return (
      <div
        className="relative aspect-video w-full overflow-hidden rounded-2xl bg-neutral"
        role="img"
        aria-label={`Video for ${title}`}
      >
        {poster && (
          <img
            src={poster}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
        )}
        <div className="absolute inset-0 flex items-center justify-center text-neutral-content/70">
          No video for this lesson yet
        </div>
      </div>
    )
  }

  // Pasted YouTube/Vimeo links play through the provider's embed player;
  // uploaded files and direct MP4/WebM links use the native player.
  const embedUrl = videoEmbedUrl(src, playingSrc === src)
  if (embedUrl) {
    if (playingSrc === src) {
      return (
        <div className="relative isolate aspect-video w-full overflow-hidden rounded-2xl bg-black [transform:translateZ(0)]">
          <iframe
            key={embedUrl}
            src={embedUrl}
            title={title}
            className="block h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      )
    }

    // Facade: EduLearn-styled thumbnail + play button. The provider player
    // (and its branding/controls) only loads after the learner presses play;
    // nothing is overlaid on the playing iframe.
    const ytId = youTubeVideoId(src)
    const thumbnail = ytId
      ? thumbFallback === ytId
        ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`
        : `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`
      : poster
    return (
      <button
        type="button"
        onClick={() => setPlayingSrc(src)}
        aria-label={`Play video: ${title}`}
        className="group relative isolate block aspect-video w-full cursor-pointer select-none overflow-hidden rounded-2xl bg-neutral text-left [backface-visibility:hidden] [transform:translateZ(0)] focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/60"
      >
        {thumbnail ? (
          <img
            src={thumbnail}
            alt=""
            draggable={false}
            // No hover zoom on the thumbnail: scaling a large image inside a
            // rounded overflow-hidden clip repaints/flickers at the edges
            // when the cursor leaves, especially unsynced with the play
            // button's own transition.
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            onError={() => {
              if (ytId && thumbFallback !== ytId) setThumbFallback(ytId)
            }}
            onLoad={(e) => {
              // maxresdefault missing -> YouTube serves a 120px placeholder;
              // swap to hqdefault once (guarded by thumbFallback).
              if (
                ytId &&
                thumbFallback !== ytId &&
                e.currentTarget.naturalWidth <= 120
              ) {
                setThumbFallback(ytId)
              }
            }}
          />
        ) : (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/70 via-neutral to-neutral" />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-content shadow-lg shadow-black/40 transition-transform duration-200 ease-out will-change-transform motion-safe:group-hover:scale-105 sm:h-20 sm:w-20">
            <FiPlay className="ml-1 h-8 w-8 fill-current sm:h-10 sm:w-10" />
          </span>
        </span>
        <span className="pointer-events-none absolute inset-x-0 bottom-0 p-4 sm:p-5">
          <span className="block truncate text-base font-bold text-white sm:text-lg">
            {title}
          </span>
        </span>
      </button>
    )
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
      {/* Keyed by src so the player resets when the lesson changes */}
      <video
        key={src}
        src={src}
        poster={poster}
        controls
        playsInline
        preload="metadata"
        className="h-full w-full"
        aria-label={title}
      >
        Your browser does not support the video tag.
      </video>
    </div>
  )
}
