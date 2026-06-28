'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function login(
  _prevState: { error: string },
  formData: FormData
) {
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  })

  if (error) {
    return { error: error.message }
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: staff } = await supabase
    .from('staff')
    .select('role')
    .eq('auth_user_id', user?.id)
    .single()

  if (!staff) {
    await supabase.auth.signOut()
    return { error: 'Akun Anda tidak terdaftar sebagai staf.' }
  }

  if (staff.role === 'owner') {
    redirect('/owner/dashboard')
  }

  redirect('/kasir/pos')
}
