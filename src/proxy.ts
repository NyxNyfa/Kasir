import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

const protectedRoutes = ['/kasir', '/owner']

export async function proxy(request: NextRequest) {
  const { user, supabase, supabaseResponse } = await updateSession(request)
  const pathname = request.nextUrl.pathname

  const isProtected = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  )

  if (isProtected && !user) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return Response.redirect(loginUrl)
  }

  if (user && pathname === '/login') {
    const { data: staff } = await supabase
      .from('staff')
      .select('role')
      .eq('auth_user_id', user.id)
      .single()

    if (staff?.role === 'owner') {
      return Response.redirect(new URL('/owner/dashboard', request.url))
    }
    return Response.redirect(new URL('/kasir/pos', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
