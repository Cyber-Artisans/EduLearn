import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { certificateService } from '../services/certificateService'
import type { Certificate } from '../types/certificate'
import {
  CertificateContext,
  type CertificateContextValue,
} from './CertificateContext'

interface CertificateProviderProps {
  children: ReactNode
  userId: string | null
}

interface State {
  certificates: Certificate[]
  loaded: boolean
}

export function CertificateProvider({
  children,
  userId,
}: CertificateProviderProps) {
  // Guests have nothing to load.
  const [state, setState] = useState<State>({ certificates: [], loaded: !userId })

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    certificateService
      .listMine()
      .then((certificates) => {
        if (!cancelled) setState({ certificates, loaded: true })
      })
      .catch(() => {
        if (!cancelled) setState({ certificates: [], loaded: true })
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  const refresh = useCallback(async () => {
    try {
      const certificates = await certificateService.listMine()
      setState({ certificates, loaded: true })
    } catch {
      // Keep showing what we already have.
    }
  }, [])

  const getByCourse = useCallback(
    (courseId: string) => state.certificates.find((c) => c.courseId === courseId),
    [state.certificates],
  )

  const getById = useCallback(
    (id: string) => state.certificates.find((c) => c.id === id),
    [state.certificates],
  )

  const value = useMemo<CertificateContextValue>(
    () => ({
      certificates: state.certificates,
      isLoading: !state.loaded,
      getByCourse,
      getById,
      refresh,
    }),
    [state, getByCourse, getById, refresh],
  )

  return (
    <CertificateContext.Provider value={value}>
      {children}
    </CertificateContext.Provider>
  )
}
