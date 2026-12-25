import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { FiMessageCircle, FiRefreshCw, FiSend, FiX } from 'react-icons/fi'
import { FaGraduationCap } from 'react-icons/fa6'
import {
  assistantService,
  type AssistantHistoryEntry,
} from '../../services/assistantService'

interface ChatMessage extends AssistantHistoryEntry {
  id: number
  /** Local greeting shown on open; never sent as history. */
  local?: boolean
}

const GREETING =
  "Hi! I'm the EduLearn Assistant. Tell me what you want to learn, your level, or a budget, and I'll recommend real courses from our catalog."

const STARTERS = [
  'I want to learn Python for data jobs, budget under $50',
  'Best beginner web development course?',
  'Show me free courses',
  'How do certificates work?',
]

const INTERNAL_LINK = /(\/courses\/[a-z0-9-]+|\/courses|\/categories|\/instructors)(?![a-z0-9-/])/g
const IS_INTERNAL_LINK = /^(\/courses\/[a-z0-9-]+|\/courses|\/categories|\/instructors)$/

/** Render plain-text replies safely: only known internal paths become links. */
function renderReply(text: string, onNavigate: () => void): ReactNode {
  const clean = text.replace(/\*\*/g, '')
  const parts = clean.split(INTERNAL_LINK)
  return parts.map((part, index) =>
    IS_INTERNAL_LINK.test(part) ? (
      <Link
        key={index}
        to={part}
        onClick={onNavigate}
        className="font-semibold text-primary underline underline-offset-2"
      >
        {part}
      </Link>
    ) : (
      <span key={index}>{part}</span>
    ),
  )
}

export function AssistantWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 0, role: 'assistant', content: GREETING, local: true },
  ])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [slow, setSlow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const nextId = useRef(1)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [lastSent, setLastSent] = useState<string | null>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages, sending, open])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  async function send(raw: string) {
    const message = raw.trim()
    if (!message || sending) return
    setLastSent(message)
    setError(null)
    setInput('')
    const history: AssistantHistoryEntry[] = messages
      .filter((entry) => !entry.local)
      .map(({ role, content }) => ({ role, content }))
    setMessages((prev) => [
      ...prev,
      { id: nextId.current++, role: 'user', content: message },
    ])
    setSending(true)
    setSlow(false)
    const slowTimer = setTimeout(() => setSlow(true), 6000)
    try {
      const result = await assistantService.chat(message, history)
      setMessages((prev) => [
        ...prev,
        { id: nextId.current++, role: 'assistant', content: result.reply },
      ])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      clearTimeout(slowTimer)
      setSending(false)
      setSlow(false)
      inputRef.current?.focus()
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    void send(input)
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <section
          aria-label="EduLearn Assistant chat"
          className="flex h-[min(34rem,calc(100dvh-7rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-2xl"
        >
          <header className="flex items-center gap-3 bg-gradient-to-r from-primary to-secondary px-4 py-3 text-primary-content">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
              <FaGraduationCap className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold">EduLearn Assistant</p>
              <p className="text-xs opacity-90">
                Course advice from our real catalog
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close EduLearn Assistant"
              className="btn btn-circle btn-ghost btn-sm text-primary-content"
            >
              <FiX className="h-5 w-5" aria-hidden />
            </button>
          </header>

          <div
            ref={listRef}
            role="log"
            aria-live="polite"
            aria-label="Assistant messages"
            className="flex-1 space-y-3 overflow-y-auto bg-base-200/60 px-3 py-4"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    message.role === 'user'
                      ? 'rounded-br-md bg-primary text-primary-content'
                      : 'rounded-bl-md bg-base-100 text-base-content shadow-sm'
                  }`}
                >
                  {message.role === 'assistant'
                    ? renderReply(message.content, () => setOpen(false))
                    : message.content}
                </div>
              </div>
            ))}

            {messages.length === 1 && !sending && (
              <div className="flex flex-wrap gap-2 pt-1">
                {STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => void send(starter)}
                    className="rounded-full border border-primary/40 bg-base-100 px-3 py-1.5 text-left text-xs font-medium text-primary transition-colors hover:bg-primary hover:text-primary-content"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            )}

            {sending && (
              <div className="flex justify-start" aria-label="Assistant is typing">
                <div className="rounded-2xl rounded-bl-md bg-base-100 px-3.5 py-2.5 text-sm text-base-content/70 shadow-sm">
                  <span className="animate-pulse">Thinking…</span>
                  {slow && (
                    <span className="mt-1 block text-xs">
                      Still working — the server may be waking up, this can
                      take up to a minute.
                    </span>
                  )}
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-2xl border border-error/40 bg-error/10 px-3.5 py-2.5 text-sm text-base-content"
              >
                <p>{error}</p>
                {lastSent && (
                  <button
                    type="button"
                    onClick={() => void send(lastSent)}
                    className="btn btn-error btn-outline btn-xs mt-2"
                  >
                    <FiRefreshCw aria-hidden /> Try again
                  </button>
                )}
              </div>
            )}
          </div>

          <form
            onSubmit={onSubmit}
            className="flex items-center gap-2 border-t border-base-300 bg-base-100 p-3"
          >
            <label htmlFor="edulearn-assistant-input" className="sr-only">
              Message the EduLearn Assistant
            </label>
            <input
              id="edulearn-assistant-input"
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={1000}
              placeholder="Ask about courses…"
              autoComplete="off"
              className="input input-bordered min-w-0 flex-1 rounded-full"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="btn btn-circle btn-primary shrink-0"
            >
              <FiSend className="h-4 w-4" aria-hidden />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? 'Close EduLearn Assistant' : 'Open EduLearn Assistant'}
        className="btn btn-primary h-14 gap-2 rounded-full px-5 shadow-xl"
      >
        {open ? (
          <FiX className="h-6 w-6" aria-hidden />
        ) : (
          <FiMessageCircle className="h-6 w-6" aria-hidden />
        )}
        <span className="hidden font-semibold sm:inline">
          {open ? 'Close' : 'Assistant'}
        </span>
      </button>
    </div>
  )
}
