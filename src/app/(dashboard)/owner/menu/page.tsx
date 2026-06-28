import { createClient } from '@/lib/supabase/server'
import MenuClient from './menu-client'
import type { Category, Product } from '@/types'

export default async function OwnerMenuPage() {
  const supabase = await createClient()

  const [categoriesRes, productsRes] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order'),
    supabase.from('products').select('*').order('name'),
  ])

  return (
    <MenuClient
      categories={(categoriesRes.data ?? []) as Category[]}
      products={(productsRes.data ?? []) as Product[]}
    />
  )
}
