import { createClient } from '@/lib/supabase/server'
import PosContent from './pos-content'
import type { Category, Product } from '@/types'

export default async function PosPage() {
  const supabase = await createClient()

  const [categoriesRes, productsRes] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order'),
    supabase.from('products').select('*').order('name'),
  ])

  const categories: Category[] = categoriesRes.data ?? []
  const products: Product[] = productsRes.data ?? []

  return <PosContent categories={categories} products={products} />
}
