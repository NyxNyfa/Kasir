import { createClient } from '@/lib/supabase/server'
import MenuContent from './menu-content'
import type { Category, Product } from '@/types'

export default async function MenuPage() {
  const supabase = await createClient()

  const [categoriesRes, productsRes] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order'),
    supabase.from('products').select('*').order('name'),
  ])

  const categories: Category[] = categoriesRes.data ?? []
  const products: Product[] = productsRes.data ?? []

  return <MenuContent categories={categories} products={products} />
}
