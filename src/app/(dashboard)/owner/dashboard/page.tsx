import { createClient } from '@/lib/supabase/server'
import { formatRupiah } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  TrendingUp,
  Receipt,
  Calculator,
  Medal,
} from 'lucide-react'

interface ProductAgg {
  id: string
  name: string
  quantity: number
  revenue: number
}

export default async function OwnerDashboardPage() {
  const supabase = await createClient()

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // ── Summary ──
  const { data: completedOrders } = await supabase
    .from('orders')
    .select('id, total_amount')
    .eq('status', 'completed')
    .gte('created_at', today.toISOString())

  const totalRevenue =
    completedOrders?.reduce((s, o) => s + o.total_amount, 0) ?? 0
  const totalTransactions = completedOrders?.length ?? 0
  const avgCheck =
    totalTransactions > 0 ? Math.round(totalRevenue / totalTransactions) : 0

  // ── Top products ──
  const completedIds = completedOrders?.map((o) => o.id) ?? []

  let topProducts: ProductAgg[] = []

  if (completedIds.length > 0) {
    const { data: items } = await supabase
      .from('order_items')
      .select('product_id, quantity, subtotal, products(name)')
      .in('order_id', completedIds)

    const map = new Map<string, ProductAgg>()
    items?.forEach((i: Record<string, unknown>) => {
      const product = (i.products as { name: string } | null) ?? { name: 'Unknown' }
      const existing = map.get(i.product_id as string)
      if (existing) {
        existing.quantity += i.quantity as number
        existing.revenue += i.subtotal as number
      } else {
        map.set(i.product_id as string, {
          id: i.product_id as string,
          name: product.name,
          quantity: i.quantity as number,
          revenue: i.subtotal as number,
        })
      }
    })

    topProducts = [...map.values()]
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10)
  }

  // ── Render ──
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
      {/* Header */}
      <div>
        <h1 className="text-lg font-bold">Dashboard</h1>
        <p className="text-xs text-neutral-500">
          Ringkasan hari ini — {new Date().toLocaleDateString('id-ID')}
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-neutral-800 bg-neutral-900/50">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <TrendingUp className="size-4 text-emerald-500" />
            <CardTitle className="text-xs font-medium text-neutral-400">
              Total Pendapatan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-emerald-400">
              {formatRupiah(totalRevenue)}
            </p>
          </CardContent>
        </Card>

        <Card className="border-neutral-800 bg-neutral-900/50">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Receipt className="size-4 text-blue-500" />
            <CardTitle className="text-xs font-medium text-neutral-400">
              Total Transaksi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-400">
              {totalTransactions}
            </p>
            <p className="text-[11px] text-neutral-500">pesanan selesai</p>
          </CardContent>
        </Card>

        <Card className="border-neutral-800 bg-neutral-900/50">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Calculator className="size-4 text-amber-500" />
            <CardTitle className="text-xs font-medium text-neutral-400">
              Rata-rata Transaksi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-amber-400">
              {formatRupiah(avgCheck)}
            </p>
            <p className="text-[11px] text-neutral-500">per pesanan</p>
          </CardContent>
        </Card>
      </div>

      {/* Top products */}
      <Card className="border-neutral-800 bg-neutral-900/50">
        <CardHeader className="flex flex-row items-center gap-2">
          <Medal className="size-4 text-amber-500" />
          <CardTitle className="text-sm font-medium text-neutral-200">
            Menu Terlaris Hari Ini
          </CardTitle>
        </CardHeader>
        <CardContent>
          {topProducts.length === 0 ? (
            <p className="py-6 text-center text-xs text-neutral-600">
              Belum ada transaksi hari ini
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-neutral-800 hover:bg-transparent">
                  <TableHead className="w-8 text-xs text-neutral-500">
                    #
                  </TableHead>
                  <TableHead className="text-xs text-neutral-500">
                    Menu
                  </TableHead>
                  <TableHead className="w-20 text-right text-xs text-neutral-500">
                    Terjual
                  </TableHead>
                  <TableHead className="w-28 text-right text-xs text-neutral-500">
                    Pendapatan
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topProducts.map((p, i) => (
                  <TableRow
                    key={p.id}
                    className="border-neutral-800 hover:bg-neutral-800/30"
                  >
                    <TableCell className="text-xs text-neutral-500">
                      {i + 1}
                    </TableCell>
                    <TableCell className="text-sm font-medium text-neutral-200">
                      {p.name}
                    </TableCell>
                    <TableCell className="text-right text-sm text-neutral-300">
                      {p.quantity}
                    </TableCell>
                    <TableCell className="text-right text-sm text-amber-500">
                      {formatRupiah(p.revenue)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
