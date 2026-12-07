export interface SyncHandlers<T> {
  /** After every successful request, in order. */
  onEach?: (value: T) => void
  /** After a successful request when nothing else is waiting: the newest server state. */
  onIdle: (value: T) => void
  /** After a failed request when nothing else is waiting: reload the truth from the server. */
  onFailure: () => void
}

/**
 * Sends requests one at a time, in the order they were queued, so quick clicks can't
 * reach the server out of order. While more requests are waiting, older answers are
 * skipped (the screen already shows newer changes); only the last answer is applied.
 * `push` never rejects.
 */
export function createSyncQueue<T>(getHandlers: () => SyncHandlers<T>) {
  let tail: Promise<unknown> = Promise.resolve()
  let pending = 0

  return {
    push(request: () => Promise<T>): Promise<void> {
      pending += 1
      const run = tail.then(request)
      tail = run.catch(() => undefined)

      return run.then(
        (value) => {
          pending -= 1
          const handlers = getHandlers()
          handlers.onEach?.(value)
          if (pending === 0) handlers.onIdle(value)
        },
        () => {
          pending -= 1
          if (pending === 0) getHandlers().onFailure()
        },
      )
    },
  }
}
