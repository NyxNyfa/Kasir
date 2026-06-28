'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Loader2,
  Bell,
  Clock,
  ChefHat,
  CheckCheck,
  X,
  ShoppingBag,
  User,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { formatRupiah } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { updateOrderStatus } from './actions'
import { Toaster } from '@/components/ui/sonner'
import { toast } from 'sonner'
import type { OrderWithItems, OrderItemJoined } from './page'

// ─── Helpers ────────────────────────────────────────────────

function shortId(id: string) {
  return id.slice(0, 8).toUpperCase()
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function playNotificationSound() {
  // Try loading external audio file first
  try {
    const audio = new Audio('/notification.mp3')
    audio.volume = 0.5
    audio.play().catch(() => fallbackBeep())
  } catch {
    fallbackBeep()
  }
}

function fallbackBeep() {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = 880
    osc.type = 'sine'
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2)
    osc.start()
    osc.stop(ctx.currentTime + 0.2)
  } catch {
    // Audio not supported
  }
}

const statusConfig: Record<
  string,
  { label: string; color: string; icon: React.ReactNode }
> = {
  pending: {
    label: 'Pending',
    color: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    icon: <Clock className="size-3" />,
  },
  processing: {
    label: 'Diproses',
    color: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    icon: <ChefHat className="size-3" />,
  },
  completed: {
    label: 'Selesai',
    color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    icon: <CheckCheck className="size-3" />,
  },
  cancelled: {
    label: 'Dibatalkan',
    color: 'bg-neutral-500/15 text-neutral-400 border-neutral-500/30',
    icon: <X className="size-3" />,
  },
}

// ─── Order Card ─────────────────────────────────────────────

function OrderCard({
  order,
  onAction,
}: {
  order: OrderWithItems
  onAction: (id: string, status: string) => void
}) {
  const [acting, setActing] = useState<string | null>(null)

  const handleAction = async (status: string) => {
    if (status === 'cancelled') {
      const ok = window.confirm(
        `Batalkan pesanan #${shortId(order.id)} a/n ${order.customer_name}?`
      )
      if (!ok) return
    }
    setActing(status)
    await onAction(order.id, status)
    setActing(null)
  }

  const cfg = statusConfig[order.status]

  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-3.5 transition-colors hover:border-neutral-700">
      {/* Header row */}
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-mono font-bold tracking-wider text-neutral-100">
            #{shortId(order.id)}
          </span>
          <Badge
            variant="outline"
            className={`gap-1 border px-1.5 py-0 text-[10px] font-normal ${cfg.color}`}
          >
            {cfg.icon}
            {cfg.label}
          </Badge>
        </div>
        <span className="shrink-0 text-[11px] text-neutral-500">
          {formatTime(order.created_at)}
        </span>
      </div>

      {/* Customer + type */}
      <div className="mb-2 flex items-center gap-3 text-xs text-neutral-400">
        <span className="flex items-center gap-1">
          <User className="size-3" />
          {order.customer_name}
        </span>
        <Badge
          variant="outline"
          className={`border px-1.5 py-0 text-[10px] font-normal ${
            order.order_type === 'self_order'
              ? 'border-amber-700/40 text-amber-500'
              : 'border-neutral-700 text-neutral-400'
          }`}
        >
          {order.order_type === 'self_order' ? 'Self' : 'Kasir'}
        </Badge>
      </div>

      {/* Items */}
      <ul className="mb-2 space-y-0.5">
        {(order.order_items as OrderItemJoined[]).slice(0, 4).map((item) => (
          <li
            key={item.id}
            className="flex justify-between text-[11px] text-neutral-500"
          >
            <span className="truncate">
              {item.quantity}x {item.products?.name ?? 'Produk'}
            </span>
            <span className="shrink-0 ml-2">
              {formatRupiah(item.subtotal)}
            </span>
          </li>
        ))}
        {(order.order_items as OrderItemJoined[]).length > 4 && (
          <li className="text-[10px] text-neutral-600">
            +{order.order_items.length - 4} item lainnya
          </li>
        )}
      </ul>

      {/* Total */}
      <div className="mb-3 flex items-center justify-between border-t border-neutral-800 pt-2">
        <span className="text-[11px] text-neutral-500">Total</span>
        <span className="text-sm font-bold text-amber-500">
          {formatRupiah(order.total_amount)}
        </span>
      </div>

      {/* Actions */}
      <div className="flex gap-1.5">
        {order.status === 'pending' && (
          <>
            <button
              onClick={() => handleAction('processing')}
              disabled={acting !== null}
              className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-blue-600 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-500 disabled:opacity-50"
            >
              {acting === 'processing' ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <ChefHat className="size-3" />
              )}
              Proses
            </button>
            <button
              onClick={() => handleAction('cancelled')}
              disabled={acting !== null}
              className="flex items-center justify-center gap-1 rounded-lg bg-neutral-800 px-3 py-1.5 text-xs font-medium text-neutral-400 transition-colors hover:bg-neutral-700 disabled:opacity-50"
            >
              {acting === 'cancelled' ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <X className="size-3" />
              )}
              Batal
            </button>
          </>
        )}

        {order.status === 'processing' && (
          <>
            <button
              onClick={() => handleAction('completed')}
              disabled={acting !== null}
              className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-600 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
            >
              {acting === 'completed' ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <CheckCheck className="size-3" />
              )}
              Selesai
            </button>
            <button
              onClick={() => handleAction('cancelled')}
              disabled={acting !== null}
              className="flex items-center justify-center gap-1 rounded-lg bg-neutral-800 px-3 py-1.5 text-xs font-medium text-neutral-400 transition-colors hover:bg-neutral-700 disabled:opacity-50"
            >
              {acting === 'cancelled' ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <X className="size-3" />
              )}
              Batal
            </button>
          </>
        )}

        {(order.status === 'completed' || order.status === 'cancelled') && (
          <span className="text-[11px] text-neutral-600 italic">
            {order.status === 'completed' ? 'Pesanan selesai' : 'Pesanan dibatalkan'}
          </span>
        )}
      </div>
    </div>
  )
}

// ─── Column ─────────────────────────────────────────────────

function Column({
  title,
  icon,
  orders,
  count,
  onAction,
}: {
  title: string
  icon: React.ReactNode
  orders: OrderWithItems[]
  count: number
  onAction: (id: string, status: string) => void
}) {
  return (
    <div className="flex flex-col min-w-0">
      <div className="mb-3 flex items-center gap-2 border-b border-neutral-800 pb-2">
        {icon}
        <h2 className="text-sm font-semibold text-neutral-200">{title}</h2>
        <span className="ml-auto text-xs text-neutral-500">{count}</span>
      </div>

      {orders.length === 0 ? (
        <div className="flex items-center justify-center py-12 text-xs text-neutral-600">
          Tidak ada pesanan
        </div>
      ) : (
        <div className="space-y-2.5">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} onAction={onAction} />
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Main Component ─────────────────────────────────────────

type TabKey = 'all' | 'pending' | 'processing' | 'completed'

const tabs: { key: TabKey; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'pending', label: 'Pending' },
  { key: 'processing', label: 'Diproses' },
  { key: 'completed', label: 'Selesai' },
]

export default function QueueContent({
  initialOrders,
}: {
  initialOrders: OrderWithItems[]
}) {
  const router = useRouter()
  const supabase = useRef(createClient())
  const [orders, setOrders] = useState<OrderWithItems[]>(initialOrders)
  const [activeTab, setActiveTab] = useState<TabKey>('all')

  // Upgrade initial orders so their items are typed correctly
  useEffect(() => {
    setOrders(initialOrders)
  }, [initialOrders])

  // ── Realtime subscription ──
  useEffect(() => {
    const channel = supabase.current
      .channel('orders-queue')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        async (payload) => {
          const newOrder = payload.new as Record<string, unknown>
          const today = new Date()
          today.setHours(0, 0, 0, 0)

          if (new Date(newOrder.created_at as string) < today) return

          // Fetch order items with product names
          const { data: items } = await supabase.current
            .from('order_items')
            .select('*, products(name)')
            .eq('order_id', newOrder.id)

          const enriched: OrderWithItems = {
            ...(newOrder as unknown as OrderWithItems),
            order_items: (items ?? []) as OrderItemJoined[],
          }

          setOrders((prev) => [enriched, ...prev])

          // Notify only for self-order
          if (newOrder.order_type === 'self_order') {
            toast.success(
              `Pesanan baru dari ${newOrder.customer_name ?? 'Pelanggan'}!`,
              {
                icon: <Bell className="size-4 text-amber-400" />,
                duration: 5000,
              }
            )
            playNotificationSound()
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders' },
        (payload) => {
          setOrders((prev) =>
            prev.map((o) =>
              o.id === payload.new.id
                ? { ...o, ...(payload.new as OrderWithItems) }
                : o
            )
          )
        }
      )
      .subscribe()

    return () => {
      supabase.current.removeChannel(channel)
    }
  }, [])

  // ── Status action handler ──
  const handleAction = useCallback(
    async (orderId: string, status: string) => {
      const res = await updateOrderStatus(orderId, status)
      if (res.error) {
        toast.error(res.error)
        return
      }
      // Optimistic update is handled by Realtime, but we revalidate for safety
      router.refresh()
    },
    [router]
  )

  // ── Filtering ──
  const filtered =
    activeTab === 'all'
      ? orders
      : orders.filter((o) => o.status === activeTab)

  const pending = orders.filter((o) => o.status === 'pending')
  const processing = orders.filter((o) => o.status === 'processing')
  const completed = orders.filter((o) => o.status === 'completed')

  return (
    <div className="flex h-dvh flex-col bg-neutral-950 text-neutral-100">
      <Toaster />

      {/* Header */}
      <header className="flex items-center justify-between border-b border-neutral-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <ShoppingBag className="size-5 text-amber-500" />
          <h1 className="text-base font-semibold">Pesanan</h1>
        </div>
        <div className="flex items-center gap-3 text-xs text-neutral-500">
          <span className="flex items-center gap-1">
            <span className="inline-block size-2 rounded-full bg-amber-500" />
            {pending.length} pending
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block size-2 rounded-full bg-blue-500" />
            {processing.length} diproses
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block size-2 rounded-full bg-emerald-500" />
            {completed.length} selesai
          </span>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-neutral-800 px-4">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`relative px-3 py-2.5 text-xs font-medium transition-colors ${
              activeTab === key
                ? 'text-amber-500'
                : 'text-neutral-500 hover:text-neutral-300'
            }`}
          >
            {label}
            {activeTab === key && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-amber-500" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'all' ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <Column
              title="Pending"
              icon={<Clock className="size-4 text-amber-400" />}
              orders={pending}
              count={pending.length}
              onAction={handleAction}
            />
            <Column
              title="Diproses"
              icon={<ChefHat className="size-4 text-blue-400" />}
              orders={processing}
              count={processing.length}
              onAction={handleAction}
            />
            <Column
              title="Selesai"
              icon={<CheckCheck className="size-4 text-emerald-400" />}
              orders={completed}
              count={completed.length}
              onAction={handleAction}
            />
          </div>
        ) : (
          <Column
            title={tabs.find((t) => t.key === activeTab)?.label ?? ''}
            icon={
              activeTab === 'pending' ? (
                <Clock className="size-4 text-amber-400" />
              ) : activeTab === 'processing' ? (
                <ChefHat className="size-4 text-blue-400" />
              ) : (
                <CheckCheck className="size-4 text-emerald-400" />
              )
            }
            orders={filtered}
            count={filtered.length}
            onAction={handleAction}
          />
        )}
      </div>
    </div>
  )
}
