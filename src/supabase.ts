import { createClient } from '@supabase/supabase-js'

const url = 'https://imzmznmdossmyntawreg.supabase.co'
const key = 'sb_publishable_uAoi5YI0Hi__C-fFgkk-pw_Fo2vOqao'

export const supabase = createClient(url, key, { auth: { flowType: 'pkce' } })
