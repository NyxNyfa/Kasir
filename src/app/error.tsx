'use client'

import { useEffect } from 'react'
import { Coffee } from 'lucide-react'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-neutral-950 px-4 text-center">
      <Coffee className="mb-6 size-14 text-amber-700/60" />

      <div className="mb-2 inline-flex size-16 items-center justify-center rounded-full bg-amber-950/30">
        <span className="text-2xl">☕</span>
      </div>

      <h1 className="mb-2 text-xl font-bold text-neutral-100">
        Waduh, mesin kopi kami error!
      </h1>

      <p className="mb-6 max-w-sm text-sm text-neutral-500">
        Maaf, terjadi gangguan teknis. Tim barista kami sedang memperbaikinya.
        Silakan coba lagi.
      </p>

      <div className="flex gap-3">
        <button
          onClick={reset}
          className="rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-amber-600"
        >
          Coba Lagi
        </button>
        <a
          href="/menu"
          className="rounded-lg border border-neutral-700 px-5 py-2.5 text-sm font-medium text-neutral-300 transition-colors hover:bg-neutral-800"
        >
          Kembali ke Menu
        </a>
      </div>

      {process.env.NODE_ENV === 'development' && (
        <pre className="mt-8 max-w-lg overflow-auto rounded-lg bg-neutral-900 p-4 text-left text-xs text-red-400">
          {error.message}
        </pre>
      )}
    </div>
  )
}
