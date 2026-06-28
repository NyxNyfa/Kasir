'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useCartStore } from '@/lib/store/useCartStore'
import { formatRupiah } from '@/lib/utils'
import { submitOrder } from './actions'
import { Toaster } from '@/components/ui/sonner'
import { toast } from 'sonner'

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full items-center justify-center rounded-lg bg-amber-700 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-amber-600 disabled:opacity-50"
    >
      {pending && <Loader2 className="mr-2 size-4 animate-spin" />}
      {pending ? 'Memproses...' : 'Pesan Sekarang'}
    </button>
  )
}

export default function CheckoutPage() {
  const router = useRouter()
  const items = useCartStore((s) => s.items)
  const hydrated = useCartStore((s) => s.hydrated)
  const totalPrice = useCartStore((s) => s.totalPrice)
  const clearCart = useCartStore((s) => s.clearCart)

  const [state, formAction] = useActionState(submitOrder, null)

  // On success: clear cart -> redirect
  useEffect(() => {
    if (state?.success && state.orderId) {
      clearCart()
      router.push(`/konfirmasi/${state.orderId}`)
    }
  }, [state, clearCart, router])

  // Show toast for general errors
  useEffect(() => {
    if (state?.errors?._form) {
      toast.error(state.errors._form)
    }
  }, [state])

  // Redirect if cart empty - only after hydration
  useEffect(() => {
    if (hydrated && items.length === 0 && !state?.success) {
      router.replace('/menu')
    }
  }, [hydrated, items, state, router])

  if (!hydrated) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-neutral-950">
        <div className="size-8 animate-spin rounded-full border-2 border-amber-700 border-t-transparent" />
      </div>
    )
  }

  if (items.length === 0) {
    return null
  }

  const serializedItems = JSON.stringify(
    items.map((i) => ({
      product_id: i.product.id,
      product_name: i.product.name,
      quantity: i.quantity,
      unit_price: i.product.price,
      subtotal: i.product.price * i.quantity,
    }))
  )

  return (
    <div className="flex min-h-dvh flex-col bg-neutral-950 text-neutral-100">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-neutral-800 bg-neutral-950/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3">
          <Link
            href="/menu"
            className="inline-flex size-8 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <span className="text-base font-medium">Checkout</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
        <form action={formAction} className="space-y-6">
          <input type="hidden" name="items" value={serializedItems} />

          {/* Customer Data */}
          <section className="space-y-4">
            <h2 className="text-sm font-semibold text-neutral-300">
              Data Pemesan
            </h2>

            <div className="space-y-2">
              <label
                htmlFor="name"
                className="text-xs font-medium text-neutral-400"
              >
                Nama Lengkap <span className="text-red-400">*</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Masukkan nama kamu"
                required
                className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-amber-700 focus:outline-none"
              />
              {state?.errors?.name && (
                <p className="text-xs text-red-400">{state.errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="phone"
                className="text-xs font-medium text-neutral-400"
              >
                Nomor HP / WhatsApp <span className="text-red-400">*</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="0812xxxxxxxx"
                required
                className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-amber-700 focus:outline-none"
              />
              {state?.errors?.phone && (
                <p className="text-xs text-red-400">{state.errors.phone}</p>
              )}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-xs font-medium text-neutral-400"
              >
                Email <span className="text-neutral-600">(opsional)</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="kamu@email.com"
                className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-amber-700 focus:outline-none"
              />
              {state?.errors?.email && (
                <p className="text-xs text-red-400">{state.errors.email}</p>
              )}
            </div>
          </section>

          {/* Order Summary */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-neutral-300">
              Ringkasan Pesanan
            </h2>

            <div className="rounded-xl border border-neutral-800 bg-neutral-900/50">
              <ul className="divide-y divide-neutral-800">
                {items.map((item) => (
                  <li
                    key={item.product.id}
                    className="flex items-center justify-between px-4 py-3"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="shrink-0 text-xs text-neutral-500">
                        {item.quantity}x
                      </span>
                      <span className="truncate text-sm text-neutral-200">
                        {item.product.name}
                      </span>
                    </div>
                    <span className="shrink-0 text-sm text-amber-500">
                      {formatRupiah(item.product.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between border-t border-neutral-800 px-4 py-3">
                <span className="text-sm font-medium text-neutral-200">
                  Total
                </span>
                <span className="text-lg font-bold text-amber-500">
                  {formatRupiah(totalPrice())}
                </span>
              </div>
            </div>
          </section>

          {/* Payment info */}
          <section className="rounded-xl border border-amber-900/30 bg-amber-950/20 px-4 py-3">
            <p className="text-xs text-amber-400/80">
              Pembayaran dilakukan di kasir. Silakan tunjukkan nomor antrean
              setelah memesan.
            </p>
          </section>

          {/* Submit */}
          <SubmitButton />
        </form>
      </main>

      <Toaster />
    </div>
  )
}
