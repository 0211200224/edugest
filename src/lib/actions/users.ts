'use server'

import { createClient, createServiceClient } from '@/lib/supabase/server'

export async function getUsers() {
  const supabase = createClient()
  const { data, error } = await supabase.from('profiles').select('*').order('nome')
  if (error) throw new Error(error.message)
  return data || []
}

export async function createUser(userData: {
  email: string; password: string; nome: string; role: string
}) {
  const admin = createServiceClient()
  const { data: profile } = await (createClient()).from('profiles').select('escola_id').single()
  if (!profile?.escola_id) throw new Error('Escola não encontrada')

  const { data, error } = await admin.auth.admin.createUser({
    email: userData.email,
    password: userData.password,
    email_confirm: true,
    user_metadata: {
      nome: userData.nome,
      role: userData.role,
      escola_id: profile.escola_id,
    },
  })
  if (error) throw new Error(error.message)
  return data.user
}

export async function toggleUserActive(userId: string, activo: boolean) {
  const supabase = createClient()
  const { error } = await supabase.from('profiles').update({ activo }).eq('id', userId)
  if (error) throw new Error(error.message)
}

export async function resetPassword(userId: string, newPassword: string) {
  const admin = createServiceClient()
  const { error } = await admin.auth.admin.updateUserById(userId, { password: newPassword })
  if (error) throw new Error(error.message)
}

export async function getCurrentProfile() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase.from('profiles').select('*, escola:escolas(*)').eq('id', user.id).single()
  return data
}
