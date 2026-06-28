'use client'

import { useState, useEffect } from 'react'
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useCartStore } from '@/lib/store/useCartStore'
import { formatRupiah } from '@/lib/utils'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

export default function CartDrawer() {
  const items = useCartStore((s) => s.items)
  const totalItems = useCartStore((s) => s.totalItems)
  const totalPrice = useCartStore((s) => s.totalPrice)
  const addItem = useCartStore((s) => s.addItem)
  const removeItem = useCartStore((s) => s.removeItem)
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const clearCart = useCartStore((s) => s.clearCart)

  const count = totalItems()

  // responsive side: bottom sheet on mobile, side drawer on desktop
  const [side, setSide] = useState<'bottom' | 'right'>('right')
  useEffect(() => {
    const check = () => setSide(window.innerWidth < 768 ? 'bottom' : 'right')
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  return (
    <Sheet>
      <SheetTrigger className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full bg-amber-700 px-5 py-3 text-sm font-medium text-white shadow-lg transition-colors hover:bg-amber-600">
        <ShoppingBag className="size-5" />
        <span className="hidden sm:inline">Keranjang</span>
        {count > 0 && (
          <span className="inline-flex size-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-amber-900">
            {count}
          </span>
        )}
      </SheetTrigger>

      <SheetContent
        side={side}
        className="flex w-full flex-col border-neutral-800 bg-neutral-950 p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-neutral-800 px-4 py-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-lg text-neutral-100">
              Keranjang ({count})
            </SheetTitle>
            {count > 0 && (
              <button
                onClick={clearCart}
                className="text-xs text-neutral-500 underline underline-offset-2 hover:text-neutral-300"
              >
                Kosongkan
              </button>
            )}
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center pt-16 text-neutral-500">
              <ShoppingBag className="mb-3 size-12" />
              <p className="text-sm">Keranjang masih kosong</p>
              <p className="text-xs">Silakan pilih menu terlebih dahulu</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.product.id}
                  className="flex items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-900/50 p-3"
                >
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-neutral-100">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-neutral-400">
                      {formatRupiah(item.product.price)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() =>
                        updateQuantity(item.product.id, item.quantity - 1)
                      }
                      className="inline-flex size-7 items-center justify-center rounded-full bg-neutral-800 text-neutral-300 transition-colors hover:bg-neutral-700"
                    >
                      <Minus className="size-3" />
                    </button>

                    <span className="flex w-8 justify-center text-sm font-medium text-neutral-100">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() => addItem(item.product)}
                      className="inline-flex size-7 items-center justify-center rounded-full bg-neutral-800 text-neutral-300 transition-colors hover:bg-neutral-700"
                    >
                      <Plus className="size-3" />
                    </button>
                  </div>

                  <p className="w-20 text-right text-sm font-medium text-amber-500">
                    {formatRupiah(item.product.price * item.quantity)}
                  </p>

                  <button
                    onClick={() => removeItem(item.product.id)}
                    className="inline-flex size-7 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-800 hover:text-red-400"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {count > 0 && (
          <div className="border-t border-neutral-800 px-4 py-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-neutral-300">Total</span>
              <span className="text-lg font-bold text-amber-500">
                {formatRupiah(totalPrice())}
              </span>
            </div>

            <a
              href="/checkout"
              className="flex w-full items-center justify-center rounded-lg bg-amber-700 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-amber-600"
            >
              Lanjut ke Checkout
            </a>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
