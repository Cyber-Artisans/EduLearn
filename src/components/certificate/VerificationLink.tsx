import { useState } from 'react'
import { FiCheck, FiCopy } from 'react-icons/fi'

interface VerificationLinkProps {
  code: string
}

/** A link anyone can open to check that this certificate is real. */
export function VerificationLink({ code }: VerificationLinkProps) {
  const [copied, setCopied] = useState(false)
  const url = `${window.location.origin}/verify/${encodeURIComponent(code)}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: the link is still visible to copy by hand.
    }
  }

  return (
    <div className="mt-6 rounded-2xl border border-base-300 bg-base-200 p-5">
      <p className="text-sm font-semibold">Share your achievement</p>
      <p className="mt-1 text-sm text-base-content/60">
        Anyone with this link can check that your certificate is genuine.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <code className="flex-1 min-w-0 truncate rounded-lg bg-base-100 px-3 py-2 text-xs">
          {url}
        </code>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => void copy()}>
          {copied ? (
            <>
              <FiCheck /> Copied
            </>
          ) : (
            <>
              <FiCopy /> Copy link
            </>
          )}
        </button>
      </div>
    </div>
  )
}
