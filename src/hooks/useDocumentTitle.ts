import { useEffect } from 'react'

export const DEFAULT_DOCUMENT_TITLE =
  'EduLearn — Learn Skills. Build Your Future.'

/**
 * Set the browser tab title for the current page.
 *
 * Pass a short page name ("Courses") and it becomes "Courses · EduLearn".
 * Pass null/undefined/'' for the site default. The default title is restored
 * when the component unmounts, so navigating away never leaves a stale title.
 * Pass `false` to leave the title entirely to another component (used by the
 * route-level title mapper for pages that title themselves from loaded data).
 */
export function useDocumentTitle(title?: string | null | false): void {
  useEffect(() => {
    if (title === false) return
    document.title = title
      ? `${title} · EduLearn`
      : DEFAULT_DOCUMENT_TITLE
    return () => {
      document.title = DEFAULT_DOCUMENT_TITLE
    }
  }, [title])
}
