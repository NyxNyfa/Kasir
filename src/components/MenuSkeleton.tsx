import { Skeleton } from '@/components/ui/skeleton'

function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900/50">
      <Skeleton className="aspect-[4/3] rounded-none bg-neutral-800" />
      <div className="space-y-2 p-3">
        <Skeleton className="h-4 w-3/4 bg-neutral-800" />
        <Skeleton className="h-3 w-full bg-neutral-800" />
        <div className="flex items-center justify-between pt-1">
          <Skeleton className="h-4 w-16 bg-neutral-800" />
          <Skeleton className="size-8 rounded-full bg-neutral-800" />
        </div>
      </div>
    </div>
  )
}

export default function MenuSkeleton() {
  return (
    <div className="flex min-h-dvh flex-col bg-neutral-950">
      <header className="border-b border-neutral-800 bg-neutral-950/80 px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Skeleton className="h-6 w-32 bg-neutral-800" />
          <Skeleton className="h-4 w-20 bg-neutral-800" />
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 py-6">
        <Skeleton className="mb-5 h-10 w-full rounded-xl bg-neutral-800" />
        <div className="mb-6 flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton
              key={i}
              className="h-7 w-16 rounded-full bg-neutral-800"
            />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </main>
    </div>
  )
}
