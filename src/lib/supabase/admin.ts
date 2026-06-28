import { createServerClient } from '@supabase/ssr'

let _admin: ReturnType<typeof createServerClient> | null = null

export function createAdminClient() {
  if (_admin) return _admin

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    throw new Error(
      'Supabase Service Role key wajib diisi di .env.local:\n' +
      'SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIs...'
    )
  }

  _admin = createServerClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    cookies: {
      getAll: () => [],
      setAll: () => {},
    },
  })

  return _admin
}
