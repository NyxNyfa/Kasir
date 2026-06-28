import Link from 'next/link'
import { Coffee } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-neutral-950 px-4 text-center">
      <Coffee className="mb-6 size-14 text-amber-700/60" />

      <div className="mb-2 inline-flex size-20 items-center justify-center rounded-full bg-neutral-900">
        <span className="text-4xl">🔍</span>
      </div>

      <h1 className="mb-2 text-xl font-bold text-neutral-100">
        Halaman Tidak Ditemukan
      </h1>

      <p className="mb-6 max-w-sm text-sm text-neutral-500">
        Halaman yang kamu cari sepertinya sudah dipindah atau tidak tersedia.
        Yuk, kembali ke menu utama.
      </p>

      <div className="flex gap-3">
        <Link
          href="/menu"
          className="rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-amber-600"
        >
          Lihat Menu
        </Link>
        <Link
          href="/"
          className="rounded-lg border border-neutral-700 px-5 py-2.5 text-sm font-medium text-neutral-300 transition-colors hover:bg-neutral-800"
        >
          Beranda
        </Link>
      </div>
    </div>
  )
}
