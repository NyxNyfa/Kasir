import Link from 'next/link'
import { CheckCircle, Coffee } from 'lucide-react'

export default async function KonfirmasiPage({
  params,
}: {
  params: Promise<{ orderId: string }>
}) {
  const { orderId } = await params
  const shortId = orderId.slice(0, 8).toUpperCase()

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-neutral-950 px-4 text-center text-neutral-100">
      <Coffee className="mb-6 size-12 text-amber-500" />

      <div className="mb-4 inline-flex size-16 items-center justify-center rounded-full bg-emerald-950/50">
        <CheckCircle className="size-8 text-emerald-400" />
      </div>

      <h1 className="mb-2 text-xl font-bold">Pesanan Diterima! 🎉</h1>

      <p className="mb-1 max-w-sm text-sm text-neutral-400">
        Pesananmu sedang disiapkan, silakan cari tempat duduk!
      </p>
      <p className="mb-6 text-xs text-neutral-500">
        Kami akan memanggil nomor antreanmu jika pesanan sudah siap.
      </p>

      <div className="mb-8 rounded-xl border border-neutral-800 bg-neutral-900/50 px-8 py-4">
        <p className="text-xs text-neutral-500">Nomor Antrean</p>
        <p className="mt-1 text-2xl font-bold tracking-widest text-amber-500">
          #{shortId}
        </p>
      </div>

      <div className="space-y-3">
        <Link
          href="/menu"
          className="inline-flex w-56 items-center justify-center rounded-lg bg-amber-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-amber-600"
        >
          Pesan Lagi
        </Link>
        <br />
        <Link
          href="/"
          className="inline-flex text-xs text-neutral-500 underline underline-offset-2 hover:text-neutral-300"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  )
}
