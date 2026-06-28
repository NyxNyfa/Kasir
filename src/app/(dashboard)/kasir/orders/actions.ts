'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateOrderStatus(
  orderId: string,
  status: string
): Promise<{ error?: string }> {
  const supabase = await createClient()

  const validStatuses = ['pending', 'processing', 'completed', 'cancelled']
  if (!validStatuses.includes(status)) {
    return { error: 'Status tidak valid.' }
  }

  const { error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId)

  if (error) {
    return { error: 'Gagal mengupdate status pesanan.' }
  }

  revalidatePath('/kasir/orders')
  return {}
}
