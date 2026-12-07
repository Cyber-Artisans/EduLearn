import { createContext } from 'react'
import type { Certificate } from '../types/certificate'

export interface CertificateContextValue {
  certificates: Certificate[]
  /** True until your certificates have been loaded. */
  isLoading: boolean
  getByCourse: (courseId: string) => Certificate | undefined
  getById: (id: string) => Certificate | undefined
  /** Fetches your certificates again (e.g. right after finishing a course). */
  refresh: () => Promise<void>
}

export const CertificateContext = createContext<
  CertificateContextValue | undefined
>(undefined)
