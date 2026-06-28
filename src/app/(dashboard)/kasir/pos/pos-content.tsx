'use client'

import { useState, useMemo, useReducer, useActionState, useEffect } from 'react'
import { useFormStatus } from 'react-dom'
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Loader2,
  Check,
} from 'lucide-react'
import { formatRupiah } from '@/lib/utils'
import { submitPosOrder } from './actions'
import { Toaster } from '@/components/ui/sonner'
import { toast } from 'sonner'
import type { Category, Product } from '@/types'

// ─── Reducer ────────────────────────────────────────────────

interface CartItem {
  product: Product
  quantity: number
}

type CartAction =
  | { type: 'add'; product: Product }
  | { type: 'remove'; productId: string }
  | { type: 'updateQty'; productId: string; quantity: number }
  | { type: 'clear' }

function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'add': {
      const existing = state.find((i) => i.product.id === action.product.id)
      if (existing) {
        return state.map((i) =>
          i.product.id === action.product.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      }
      return [...state, { product: action.product, quantity: 1 }]
    }
    case 'remove':
      return state.filter((i) => i.product.id !== action.productId)
    case 'updateQty':
      if (action.quantity <= 0) {
        return state.filter((i) => i.product.id !== action.productId)
      }
      return state.map((i) =>
        i.product.id === action.productId
          ? { ...i, quantity: action.quantity }
          : i
      )
    case 'clear':
      return []
  }
}

// ─── Submit button ──────────────────────────────────────────

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-700 py-3 text-sm font-medium text-white transition-colors hover:bg-amber-600 disabled:opacity-50"
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Check className="size-4" />
      )}
      {pending ? 'Memproses...' : 'Proses Pesanan'}
    </button>
  )
}

// ─── Main component ─────────────────────────────────────────

export default function PosContent({
  categories,
  products,
}: {
  categories: Category[]
  products: Product[]
}) {
  const [cart, dispatch] = useReducer(cartReducer, [])
  const [customerName, setCustomerName] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('tunai')
  const [cashReceived, setCashReceived] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const [state, formAction] = useActionState(submitPosOrder, null)

  useEffect(() => {
    if (state?.success) {
      toast.success('Pesanan berhasil diproses!')
      dispatch({ type: 'clear' })
      setCustomerName('')
      setCashReceived('')
    }
    if (state?.error) {
      toast.error(state.error)
    }
  }, [state])

  // Filtered products
  const filtered = useMemo(() => {
    let result = products
    if (activeCategory !== 'all') {
      result = result.filter((p) => p.category_id === activeCategory)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter((p) => p.name.toLowerCase().includes(q))
    }
    return result
  }, [products, activeCategory, searchQuery])

  // Cart calculations
  const totalItems = cart.reduce((s, i) => s + i.quantity, 0)
  const totalPrice = cart.reduce((s, i) => s + i.product.price * i.quantity, 0)
  const received = parseInt(cashReceived.replace(/\D/g, ''), 10) || 0
  const change = received - totalPrice

  // Serialise cart for hidden input
  const serialised = JSON.stringify(
    cart.map((i) => ({
      product_id: i.product.id,
      product_name: i.product.name,
      quantity: i.quantity,
      unit_price: i.product.price,
      subtotal: i.product.price * i.quantity,
    }))
  )

  return (
    <div className="flex h-dvh divide-x divide-neutral-800 bg-neutral-950 text-neutral-100">
      <Toaster />

      {/* ===== LEFT PANEL — MENU ===== */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <div className="border-b border-neutral-800 px-4 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              placeholder="Cari menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 py-2 pl-10 pr-4 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-amber-700 focus:outline-none"
              autoFocus
            />
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-neutral-800 px-4 py-2.5 scrollbar-none">
          <button
            onClick={() => setActiveCategory('all')}
            className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
              activeCategory === 'all'
                ? 'bg-amber-700 text-white'
                : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800'
            }`}
          >
            Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                activeCategory === cat.id
                  ? 'bg-amber-700 text-white'
                  : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Product grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {filtered.length === 0 ? (
            <div className="flex items-center justify-center pt-20 text-sm text-neutral-500">
              Menu tidak ditemukan
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5 lg:grid-cols-4 xl:grid-cols-5">
              {filtered.map((product) => (
                <button
                  key={product.id}
                  onClick={() => {
                    if (product.is_available) dispatch({ type: 'add', product })
                  }}
                  disabled={!product.is_available}
                  className="group flex flex-col items-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900/50 p-3 text-center transition-all hover:border-neutral-700 hover:bg-neutral-900 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span className="text-2xl">
                    {product.category_id ===
                    'a0000000-0000-0000-0000-000000000001'
                      ? '☕'
                      : product.category_id ===
                           'a0000000-0000-0000-0000-000000000003'
                         ? '🍚'
                         : product.category_id ===
                              'a0000000-0000-0000-0000-000000000004'
                           ? '🧇'
                           : '🍽️'}
                  </span>
                  <p className="text-xs font-medium leading-tight text-neutral-200 line-clamp-2">
                    {product.name}
                  </p>
                  <p className="text-xs font-semibold text-amber-500">
                    {formatRupiah(product.price)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ===== RIGHT PANEL — CART ===== */}
      <div className="flex w-[380px] shrink-0 flex-col">
        {/* Cart header */}
        <div className="border-b border-neutral-800 px-4 py-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Pesanan</h2>
            <span className="text-xs text-neutral-500">{totalItems} item</span>
          </div>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {cart.length === 0 ? (
            <div className="flex items-center justify-center pt-16 text-xs text-neutral-500">
              Klik menu di samping untuk menambah pesanan
            </div>
          ) : (
            <ul className="space-y-2">
              {cart.map((item) => (
                <li
                  key={item.product.id}
                  className="flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900/30 px-3 py-2"
                >
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-neutral-200">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {formatRupiah(item.product.price)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() =>
                        dispatch({
                          type: 'updateQty',
                          productId: item.product.id,
                          quantity: item.quantity - 1,
                        })
                      }
                      className="inline-flex size-6 items-center justify-center rounded-full bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
                    >
                      <Minus className="size-3" />
                    </button>
                    <span className="flex w-7 justify-center text-xs font-medium text-neutral-200">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => dispatch({ type: 'add', product: item.product })}
                      className="inline-flex size-6 items-center justify-center rounded-full bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
                    >
                      <Plus className="size-3" />
                    </button>
                  </div>

                  <p className="w-16 text-right text-xs font-medium text-amber-500">
                    {formatRupiah(item.product.price * item.quantity)}
                  </p>

                  <button
                    onClick={() =>
                      dispatch({ type: 'remove', productId: item.product.id })
                    }
                    className="inline-flex size-6 items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-800 hover:text-red-400"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Cart footer — form */}
        <form action={formAction} className="border-t border-neutral-800 px-4 py-3">
          <input type="hidden" name="items" value={serialised} />

          <div className="space-y-3">
            {/* Customer name */}
            <input
              type="text"
              name="customerName"
              placeholder="Nama pelanggan (opsional)"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-amber-700 focus:outline-none"
            />

            {/* Payment method */}
            <div className="flex gap-2">
              {['tunai', 'qris', 'transfer'].map((value) => (
                <label
                  key={value}
                  className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
                    paymentMethod === value
                      ? 'border-amber-700 bg-amber-950/30 text-amber-500'
                      : 'border-neutral-800 bg-neutral-900 text-neutral-400 hover:bg-neutral-800'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={value}
                    checked={paymentMethod === value}
                    onChange={() => setPaymentMethod(value)}
                    className="sr-only"
                  />
                  {value === 'tunai' && '💵'}
                  {value === 'qris' && '📱'}
                  {value === 'transfer' && '🏦'}
                  <span className="capitalize">{value}</span>
                </label>
              ))}
            </div>

            {/* Cash calculator (only for Tunai) */}
            {paymentMethod === 'tunai' && (
              <div className="space-y-1.5">
                <label className="text-xs text-neutral-500">
                  Uang Diterima
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Rp 0"
                  value={cashReceived}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/\D/g, '')
                    setCashReceived(raw ? formatRupiah(parseInt(raw, 10)) : '')
                  }}
                  className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-amber-700 focus:outline-none"
                />
                {received > 0 && change >= 0 && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-500">Kembalian</span>
                    <span className="font-semibold text-emerald-400">
                      {formatRupiah(change)}
                    </span>
                  </div>
                )}
                {received > 0 && change < 0 && (
                  <div className="text-xs text-red-400">
                    Uang kurang {formatRupiah(Math.abs(change))}
                  </div>
                )}
              </div>
            )}

            {/* Total */}
            <div className="flex items-center justify-between border-t border-neutral-800 pt-2">
              <span className="text-sm text-neutral-300">Total</span>
              <span className="text-lg font-bold text-amber-500">
                {formatRupiah(totalPrice)}
              </span>
            </div>

            {/* Submit */}
            <SubmitButton />
          </div>
        </form>
      </div>
    </div>
  )
}
