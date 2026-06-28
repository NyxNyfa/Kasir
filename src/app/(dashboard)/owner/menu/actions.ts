'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function toggleAvailability(
  productId: string,
  isAvailable: boolean
) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('products')
    .update({ is_available: !isAvailable })
    .eq('id', productId)

  if (error) return { error: 'Gagal mengubah status.' }
  revalidatePath('/owner/menu')
  return {}
}

export async function createProduct(
  _prevState: { error?: string; success?: boolean } | null,
  formData: FormData
) {
  const supabase = await createClient()

  const name = (formData.get('name') as string)?.trim()
  const price = parseInt(formData.get('price') as string, 10)
  const categoryId = formData.get('category_id') as string
  const description = (formData.get('description') as string)?.trim() || null

  if (!name || name.length < 2) return { error: 'Nama minimal 2 karakter' }
  if (!price || price < 500) return { error: 'Harga tidak valid' }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  const { error } = await supabase.from('products').insert({
    name,
    slug,
    price,
    category_id: categoryId,
    description,
    is_available: true,
    is_featured: false,
  })

  if (error) return { error: 'Gagal menambah produk. ' + error.message }
  revalidatePath('/owner/menu')
  return { success: true }
}

export async function updateProduct(
  _prevState: { error?: string; success?: boolean } | null,
  formData: FormData
) {
  const supabase = await createClient()

  const id = formData.get('id') as string
  const name = (formData.get('name') as string)?.trim()
  const price = parseInt(formData.get('price') as string, 10)
  const categoryId = formData.get('category_id') as string
  const description = (formData.get('description') as string)?.trim() || null

  if (!name || name.length < 2) return { error: 'Nama minimal 2 karakter' }
  if (!price || price < 500) return { error: 'Harga tidak valid' }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  const { error } = await supabase
    .from('products')
    .update({ name, slug, price, category_id: categoryId, description })
    .eq('id', id)

  if (error) return { error: 'Gagal mengupdate produk.' }
  revalidatePath('/owner/menu')
  return { success: true }
}
