'use server'

import { createAdminClient } from '@/lib/supabase/admin'

interface OrderItemInput {
  product_id: string
  quantity: number
  unit_price: number
  subtotal: number
}

interface SubmitResult {
  success?: true
  orderId?: string
  errors?: Record<string, string>
}

export async function submitOrder(
  _prevState: SubmitResult | null,
  formData: FormData
): Promise<SubmitResult> {
  const name = (formData.get('name') as string)?.trim()
  const phone = (formData.get('phone') as string)?.trim()
  const email = (formData.get('email') as string)?.trim()

  let rawItems: OrderItemInput[]
  try {
    rawItems = JSON.parse(formData.get('items') as string)
  } catch {
    return { errors: { _form: 'Data pesanan tidak valid.' } }
  }

  // Coerce numeric fields to safe integers
  const items = rawItems.map((i) => ({
    product_id: i.product_id,
    quantity: Math.max(1, Math.floor(Number(i.quantity))),
    unit_price: Math.max(0, Math.floor(Number(i.unit_price))),
    subtotal: Math.max(0, Math.floor(Number(i.subtotal))),
  }))

  const errors: Record<string, string> = {}

  if (!name || name.length < 2) {
    errors.name = 'Nama minimal 2 karakter'
  }
  if (!phone) {
    errors.phone = 'Nomor HP wajib diisi'
  } else if (!/^0\d{9,12}$/.test(phone.replace(/\s/g, ''))) {
    errors.phone = 'Format nomor HP tidak valid'
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Format email tidak valid'
  }
  if (items.length === 0) {
    errors._form = 'Keranjang masih kosong'
  }

  if (Object.keys(errors).length > 0) {
    return { errors }
  }

  const total_amount = items.reduce((sum, i) => sum + i.subtotal, 0)

  // Use admin client (service_role) to bypass RLS
  const supabase = createAdminClient()

  // ── Step 1: INSERT order ──────────────────────────────────
  const { data: order, error: orderErr } = await supabase
    .from('orders')
    .insert({
      customer_name: name,
      customer_phone: phone,
      customer_email: email || null,
      order_type: 'self_order',
      status: 'pending',
      total_amount,
      payment_status: 'unpaid',
    })
    .select('id')
    .single()

  if (orderErr) {
    console.error('=== ADMIN INSERT ORDER ERROR ===')
    console.error('code:', orderErr.code)
    console.error('message:', orderErr.message)
    console.error('details:', orderErr.details)
    console.error('hint:', orderErr.hint)

    return {
      errors: {
        _form: `Gagal membuat pesanan (${orderErr.code || 'unknown'}). Cek terminal untuk detail.`,
      },
    }
  }

  // ── Step 2: INSERT order_items ────────────────────────────
  const orderItems = items.map((i) => ({
    order_id: order.id,
    product_id: i.product_id,
    quantity: i.quantity,
    unit_price: i.unit_price,
    subtotal: i.subtotal,
  }))

  const { error: itemsErr } = await supabase
    .from('order_items')
    .insert(orderItems)

  if (itemsErr) {
    console.error('=== ADMIN INSERT ORDER_ITEMS ERROR ===')
    console.error('code:', itemsErr.code)
    console.error('message:', itemsErr.message)
    console.error('details:', itemsErr.details)
    console.error('hint:', itemsErr.hint)
    console.error('order_id:', order.id)

    // Rollback orphan order
    await supabase.from('orders').delete().eq('id', order.id)

    if (itemsErr.code === '23503') {
      return {
        errors: {
          _form: 'Produk tidak ditemukan — seed data mungkin belum dijalankan.',
        },
      }
    }

    return {
      errors: {
        _form: `Gagal menyimpan item (${itemsErr.code || 'unknown'}). Cek terminal untuk detail.`,
      },
    }
  }

  return { success: true, orderId: order.id }
}
