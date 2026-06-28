'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { LogOut, Coffee, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { logout } from '@/actions/logout'

function LogoutButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-red-400 disabled:opacity-50"
    >
      {pending ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <LogOut className="size-3.5" />
      )}
      Keluar
    </button>
  )
}

export default function DashboardNav({ role }: { role: string }) {
  const [, formAction] = useActionState(logout, null)

  return (
    <nav className="sticky top-0 z-40 border-b border-neutral-800 bg-neutral-950/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5">
        <div className="flex items-center gap-3">
          <Link href={role === 'owner' ? '/owner/dashboard' : '/kasir/pos'}>
            <Coffee className="size-5 text-amber-500" />
          </Link>
          <span className="text-sm font-medium text-neutral-100">
            Cava Warkop
          </span>
          <span className="rounded bg-neutral-800 px-1.5 py-0.5 text-[10px] uppercase text-neutral-400">
            {role}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {role === 'owner' && (
            <>
              <Link
                href="/owner/dashboard"
                className="rounded-lg px-3 py-1.5 text-xs text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-neutral-200"
              >
                Dashboard
              </Link>
              <Link
                href="/owner/menu"
                className="rounded-lg px-3 py-1.5 text-xs text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-neutral-200"
              >
                Menu
              </Link>
            </>
          )}
          {role !== 'owner' && (
            <>
              <Link
                href="/kasir/pos"
                className="rounded-lg px-3 py-1.5 text-xs text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-neutral-200"
              >
                POS
              </Link>
              <Link
                href="/kasir/orders"
                className="rounded-lg px-3 py-1.5 text-xs text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-neutral-200"
              >
                Pesanan
              </Link>
            </>
          )}
          <form action={formAction}>
            <LogoutButton />
          </form>
        </div>
      </div>
    </nav>
  )
}
