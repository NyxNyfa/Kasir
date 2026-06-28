'use client'

import { Plus } from 'lucide-react'
import { useCartStore } from '@/lib/store/useCartStore'
import { formatRupiah } from '@/lib/utils'
import type { Product } from '@/types'

export default function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem)

  return (
    <div className="group relative overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900/50 transition-all hover:border-neutral-700 hover:bg-neutral-900">
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-neutral-900">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <span className="select-none text-5xl text-neutral-600">🍽️</span>
        )}
      </div>

      <div className="space-y-2 p-3">
        <h3 className="text-sm font-medium text-neutral-100 line-clamp-1">
          {product.name}
        </h3>

        <p className="text-xs text-neutral-400 line-clamp-1">
          {product.description ?? product.name}
        </p>

        <div className="flex items-center justify-between pt-1">
          <span className="text-sm font-semibold text-amber-500">
            {formatRupiah(product.price)}
          </span>

          <button
            onClick={() => addItem(product)}
            disabled={!product.is_available}
            className="inline-flex size-8 items-center justify-center rounded-full bg-amber-700 text-white transition-colors hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-neutral-700 disabled:text-neutral-500"
          >
            {product.is_available ? (
              <Plus className="size-4" />
            ) : (
              <span className="text-[10px] font-medium">Habis</span>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
