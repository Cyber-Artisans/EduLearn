import type { Certificate } from '../types/certificate'
import { apiRequest } from './apiClient'

/** What anyone can see when checking a certificate code (no account details). */
export interface VerifiedCertificate {
  certificateCode: string
  studentName: string
  courseName: string
  instructorName: string
  issuedAt: string
}

export const certificateService = {
  /**
   * The logged-in student's certificates. They are issued by the server when the last
   * lesson of a course is completed; the browser can no longer create or change them.
   */
  async listMine(): Promise<Certificate[]> {
    const res = await apiRequest<{ data: { certificates: Certificate[] } }>(
      '/certificates/me',
    )
    return res.data.certificates
  },

  /** Public check of a certificate code. Rejects with a readable message if it isn't real. */
  async verify(code: string): Promise<VerifiedCertificate> {
    const res = await apiRequest<{ data: { certificate: VerifiedCertificate } }>(
      `/certificates/verify/${encodeURIComponent(code)}`,
      { auth: false },
    )
    return res.data.certificate
  },
}
