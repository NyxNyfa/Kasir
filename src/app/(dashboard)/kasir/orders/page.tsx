import { createClient } from '@/lib/supabase/server'
import QueueContent from './queue-content'
import type { Product } from '@/types'

export interface OrderItemJoined {
  id: string
  order_id: string
  product_id: string
  quantity: number
  unit_price: number
  subtotal: number
  products: Pick<Product, 'name'> | null
}

export interface OrderWithItems {
  id: string
  customer_name: string
  customer_phone: string | null
  order_type: 'self_order' | 'cashier'
  status: 'pending' | 'processing' | 'completed' | 'cancelled'
  total_amount: number
  payment_method: string | null
  payment_status: string
  created_at: string
  order_items: OrderItemJoined[]
}

export default async function OrdersPage() {
  const supabase = await createClient()

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const { data: orders } = await supabase
    .from('orders')
    .select('*, order_items(*, products(name))')
    .gte('created_at', today.toISOString())
    .order('created_at', { ascending: false })

  return <QueueContent initialOrders={(orders ?? []) as OrderWithItems[]} />
}
