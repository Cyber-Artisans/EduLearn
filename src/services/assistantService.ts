import { apiRequest } from './apiClient'

export interface AssistantHistoryEntry {
  role: 'user' | 'assistant'
  content: string
}

export interface AssistantCourseSuggestion {
  slug: string
  title: string
  categoryName: string
  level: string
  price: number
  isFree: boolean
  rating: number
  lessonCount: number
  durationHours: number
  path: string
}

export interface AssistantReply {
  reply: string
  source: 'gemini' | 'fallback'
  courses: AssistantCourseSuggestion[]
}

export const assistantService = {
  async chat(
    message: string,
    history: AssistantHistoryEntry[],
  ): Promise<AssistantReply> {
    const res = await apiRequest<{ data: AssistantReply }>('/assistant/chat', {
      method: 'POST',
      body: { message, history: history.slice(-10) },
      auth: false,
      // Generous timeout: the free backend may need ~30-60s to wake up,
      // and Gemini itself can take a few seconds.
      timeoutMs: 90000,
    })
    return res.data
  },
}
