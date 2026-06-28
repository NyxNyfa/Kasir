import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function OwnerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: staff } = await supabase
    .from('staff')
    .select('role')
    .eq('auth_user_id', user.id)
    .single()

  if (staff?.role !== 'owner') redirect('/kasir/pos')

  return (
    <div className="flex h-dvh flex-col bg-neutral-950 text-neutral-100">
      <header className="flex items-center justify-between border-b border-neutral-800 px-4 py-2.5">
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold tracking-tight">
            🏪 Cava Warkop
          </span>
          <nav className="flex gap-3 text-xs text-neutral-500">
            <Link
              href="/owner/dashboard"
              className="underline-offset-4 hover:text-neutral-300 hover:underline"
            >
              Dashboard
            </Link>
            <Link
              href="/owner/menu"
              className="underline-offset-4 hover:text-neutral-300 hover:underline"
            >
              Kelola Menu
            </Link>
          </nav>
        </div>
        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="text-xs text-neutral-600 underline-offset-2 hover:text-neutral-400 hover:underline"
          >
            Keluar
          </button>
        </form>
      </header>
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}
