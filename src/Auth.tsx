import { ReactNode, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'
import { Provider } from './store'
import Onboarding from './onboarding/Onboarding'

export default function Auth({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  if (session === undefined) return <p className="p-8">Memuat…</p>
  if (!session) return <Onboarding />
  return <Provider key={session.user.id} userId={session.user.id} userEmail={session.user.email ?? ''} createdAt={session.user.created_at ?? ''}>{children}</Provider>
}