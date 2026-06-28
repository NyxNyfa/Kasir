'use server'

import { createClient } from '@/lib/supabase/server'

interface PosItem {
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  subtotal: number
}

export async function submitPosOrder(
  _prevState: { error?: string; success?: boolean; orderId?: string } | null,
  formData: FormData
) {
  const supabase = await createClient()

  const customerName = (formData.get('customerName') as string)?.trim() || null
  const paymentMethod = formData.get('paymentMethod') as string
  const items: PosItem[] = JSON.parse(formData.get('items') as string)

  if (items.length === 0) {
    return { error: 'Belum ada item di pesanan.' }
  }

  const total_amount = items.reduce((sum, i) => sum + i.subtotal, 0)

  const { data: order, error: orderErr } = await supabase
    .from('orders')
    .insert({
      customer_name: customerName || 'Pelanggan',
      customer_phone: null,
      customer_email: null,
      order_type: 'cashier',
      status: 'processing',
      total_amount,
      payment_method: paymentMethod,
      payment_status: paymentMethod === 'tunai' ? 'paid' : 'unpaid',
    })
    .select('id')
    .single()

  if (orderErr) {
    return { error: 'Gagal menyimpan pesanan.' }
  }

  const { error: itemsErr } = await supabase.from('order_items').insert(
    items.map((i) => ({
      order_id: order.id,
      product_id: i.product_id,
      quantity: i.quantity,
      unit_price: i.unit_price,
      subtotal: i.subtotal,
    }))
  )

  if (itemsErr) {
    await supabase.from('orders').delete().eq('id', order.id)
    return { error: 'Gagal menyimpan item pesanan.' }
  }

  return { success: true, orderId: order.id }
}
