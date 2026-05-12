import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { getMyStudentProfile, getMyVendorProfile } from '../lib/db'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [role, setRole] = useState(() => localStorage.getItem('aquafill-role') || null)
  const [loading, setLoading] = useState(true)

  async function resolveRole(nextSession) {
    if (!nextSession?.user) {
      setRole(null)
      localStorage.removeItem('aquafill-role')
      return
    }
    const [vendor, student] = await Promise.all([getMyVendorProfile(), getMyStudentProfile()])
    const nextRole = vendor ? 'vendor' : student ? 'student' : null
    setRole(nextRole)
    if (nextRole) localStorage.setItem('aquafill-role', nextRole)
    else localStorage.removeItem('aquafill-role')
  }

  useEffect(() => {
    let mounted = true
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return
      setSession(data.session)
      setUser(data.session?.user ?? null)
      await resolveRole(data.session)
      if (mounted) setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      resolveRole(nextSession).finally(() => setLoading(false))
    })
    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const value = useMemo(() => ({ session, user, role, loading, refreshRole: () => resolveRole(session) }), [session, user, role, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
