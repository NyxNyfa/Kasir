'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { login } from './actions'
import { Coffee, Loader2 } from 'lucide-react'

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center rounded-lg bg-amber-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-amber-800 disabled:opacity-50"
    >
      {pending && <Loader2 className="mr-2 size-4 animate-spin" />}
      {pending ? 'Memproses...' : 'Masuk'}
    </button>
  )
}

export default function LoginPage() {
  const [state, formAction] = useActionState(login, { error: '' })

  return (
    <div className="flex min-h-dvh items-center justify-center bg-neutral-950 p-4">
      <Card className="w-full max-w-sm border-neutral-800 bg-neutral-900">
        <CardHeader className="items-center space-y-1 text-center">
          <Coffee className="size-10 text-amber-500" />
          <CardTitle className="text-xl text-neutral-100">
            Cava Warkop
          </CardTitle>
          <CardDescription className="text-neutral-400">
            Masuk ke panel staf
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm text-neutral-300">
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="nama@cava-warkop.id"
                required
                autoComplete="email"
                className="border-neutral-700 bg-neutral-800 text-neutral-100 placeholder:text-neutral-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm text-neutral-300">
                Password
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                required
                autoComplete="current-password"
                className="border-neutral-700 bg-neutral-800 text-neutral-100 placeholder:text-neutral-500"
              />
            </div>

            {state?.error && (
              <p className="rounded-md bg-red-950/50 px-3 py-2 text-sm text-red-400">
                {state.error}
              </p>
            )}

            <SubmitButton />
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
