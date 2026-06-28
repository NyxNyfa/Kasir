'use client'

import { useState, useActionState, useEffect } from 'react'
import { useFormStatus } from 'react-dom'
import { Pencil, Loader2, Plus, Check, X } from 'lucide-react'
import { formatRupiah } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  toggleAvailability,
  createProduct,
  updateProduct,
} from './actions'
import { Toaster } from '@/components/ui/sonner'
import { toast } from 'sonner'
import type { Category, Product } from '@/types'

// ─── Availability Switch ────────────────────────────────────

function AvailabilitySwitch({
  product,
}: {
  product: Product
}) {
  const [pending, setPending] = useState(false)

  const handleToggle = async () => {
    setPending(true)
    const res = await toggleAvailability(product.id, product.is_available)
    if (res.error) toast.error(res.error)
    setPending(false)
  }

  return (
    <button
      onClick={handleToggle}
      disabled={pending}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors disabled:opacity-50 ${
        product.is_available
          ? 'bg-emerald-950/40 text-emerald-400 hover:bg-emerald-900/50'
          : 'bg-red-950/30 text-red-400 hover:bg-red-900/40'
      }`}
    >
      {pending ? (
        <Loader2 className="size-3 animate-spin" />
      ) : product.is_available ? (
        <Check className="size-3" />
      ) : (
        <X className="size-3" />
      )}
      {product.is_available ? 'Tersedia' : 'Habis'}
    </button>
  )
}

// ─── Product Form ───────────────────────────────────────────

function ProductForm({
  product,
  categories,
  onDone,
}: {
  product?: Product | null
  categories: Category[]
  onDone: () => void
}) {
  const action = product ? updateProduct : createProduct
  const [state, formAction] = useActionState(action, null)
  const { pending } = useFormStatus()

  useEffect(() => {
    if (state?.success) {
      toast.success(product ? 'Produk diupdate!' : 'Produk ditambahkan!')
      onDone()
    }
    if (state?.error) toast.error(state.error)
  }, [state, product, onDone])

  return (
    <form action={formAction} className="space-y-4">
      {product && <input type="hidden" name="id" value={product.id} />}

      <div className="space-y-1.5">
        <label className="text-xs text-neutral-400">Nama Menu</label>
        <input
          name="name"
          defaultValue={product?.name ?? ''}
          required
          className="w-full rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 focus:border-amber-700 focus:outline-none"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs text-neutral-400">Kategori</label>
        <select
          name="category_id"
          defaultValue={product?.category_id ?? categories[0]?.id}
          required
          className="w-full rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 focus:border-amber-700 focus:outline-none"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs text-neutral-400">
          Harga (Rp)
        </label>
        <input
          name="price"
          type="number"
          min="500"
          defaultValue={product?.price ?? ''}
          required
          className="w-full rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 focus:border-amber-700 focus:outline-none"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs text-neutral-400">
          Deskripsi{' '}
          <span className="text-neutral-600">(opsional)</span>
        </label>
        <textarea
          name="description"
          rows={2}
          defaultValue={product?.description ?? ''}
          className="w-full rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-amber-700 focus:outline-none resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-700 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-600 disabled:opacity-50"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        {product ? 'Simpan Perubahan' : 'Tambah Produk'}
      </button>
    </form>
  )
}

// ─── Main ───────────────────────────────────────────────────

export default function MenuClient({
  categories,
  products,
}: {
  categories: Category[]
  products: Product[]
}) {
  const [editProduct, setEditProduct] = useState<Product | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
      <Toaster />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">Kelola Menu</h1>
          <p className="text-xs text-neutral-500">
            {products.length} produk terdaftar
          </p>
        </div>

        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger className="inline-flex items-center gap-1.5 rounded-lg bg-amber-700 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-amber-600">
            <Plus className="size-4" />
            Tambah Produk
          </DialogTrigger>
          <DialogContent className="border-neutral-800 bg-neutral-950 text-neutral-100 sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-sm text-neutral-200">
                Tambah Produk
              </DialogTitle>
            </DialogHeader>
            <ProductForm
              categories={categories}
              onDone={() => setAddOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-neutral-800 bg-neutral-900/30">
        <Table>
          <TableHeader>
            <TableRow className="border-neutral-800 hover:bg-transparent">
              <TableHead className="text-xs text-neutral-500">
                Menu
              </TableHead>
              <TableHead className="text-xs text-neutral-500">
                Kategori
              </TableHead>
              <TableHead className="text-right text-xs text-neutral-500">
                Harga
              </TableHead>
              <TableHead className="text-center text-xs text-neutral-500">
                Status
              </TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow className="border-neutral-800 hover:bg-transparent">
                <TableCell
                  colSpan={5}
                  className="py-10 text-center text-xs text-neutral-600"
                >
                  Belum ada produk
                </TableCell>
              </TableRow>
            ) : (
              products.map((p) => (
                <TableRow
                  key={p.id}
                  className="border-neutral-800 hover:bg-neutral-800/30"
                >
                  <TableCell className="text-sm font-medium text-neutral-200">
                    {p.name}
                  </TableCell>
                  <TableCell className="text-xs text-neutral-500">
                    {categories.find((c) => c.id === p.category_id)?.name ??
                      '-'}
                  </TableCell>
                  <TableCell className="text-right text-sm text-amber-500">
                    {formatRupiah(p.price)}
                  </TableCell>
                  <TableCell className="text-center">
                    <AvailabilitySwitch product={p} />
                  </TableCell>
                  <TableCell>
                    <Dialog open={editOpen && editProduct?.id === p.id} onOpenChange={(open) => {
                      setEditOpen(open)
                      if (!open) setEditProduct(null)
                    }}>
                      <DialogTrigger
                        onClick={() => {
                          setEditProduct(p)
                          setEditOpen(true)
                        }}
                        className="inline-flex size-7 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-800 hover:text-neutral-300"
                      >
                        <Pencil className="size-3.5" />
                      </DialogTrigger>
                      <DialogContent className="border-neutral-800 bg-neutral-950 text-neutral-100 sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle className="text-sm text-neutral-200">
                            Edit {p.name}
                          </DialogTitle>
                        </DialogHeader>
                        <ProductForm
                          product={p}
                          categories={categories}
                          onDone={() => {
                            setEditOpen(false)
                            setEditProduct(null)
                          }}
                        />
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
