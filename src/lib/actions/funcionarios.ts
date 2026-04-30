'use server'

import { createClient } from '@/lib/supabase/server'
import type { FuncionarioFormData } from '@/types'

export async function getFuncionarios(filters?: {
  search?: string
  cargo?: string
  activo?: boolean
}) {
  const supabase = createClient()
  let query = supabase
    .from('funcionarios')
    .select(`*, nivel_salarial:niveis_salariais(id, nivel, nome, valor)`)
    .order('nome')

  if (filters?.search) query = query.ilike('nome', `%${filters.search}%`)
  if (filters?.cargo && filters.cargo !== 'all') query = query.eq('cargo', filters.cargo)
  if (filters?.activo !== undefined) query = query.eq('activo', filters.activo)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data || []
}

export async function createFuncionario(formData: FuncionarioFormData) {
  const supabase = createClient()
  const { data: profile } = await supabase.from('profiles').select('escola_id').single()
  if (!profile?.escola_id) throw new Error('Escola não encontrada')

  const { data: nivel } = await supabase
    .from('niveis_salariais').select('valor').eq('id', formData.nivel_salarial_id).single()

  const { data, error } = await supabase.from('funcionarios').insert({
    nome: formData.nome, cargo: formData.cargo,
    nivel_salarial_id: formData.nivel_salarial_id,
    salario_base: nivel?.valor || 0,
    data_admissao: formData.data_admissao || null,
    telefone: formData.telefone || null, email: formData.email || null,
    escola_id: profile.escola_id,
  }).select().single()

  if (error) throw new Error(error.message)
  return data
}

export async function getNiveisSalariais() {
  const supabase = createClient()
  const { data, error } = await supabase.from('niveis_salariais').select('*').order('nivel')
  if (error) throw new Error(error.message)
  return data || []
}

export async function processarFolha(mes: string) {
  const supabase = createClient()
  const { data: profile } = await supabase.from('profiles').select('escola_id').single()
  if (!profile?.escola_id) throw new Error('Escola não encontrada')

  const { data, error } = await supabase.rpc('processar_folha_salarial', {
    p_mes: mes, p_escola_id: profile.escola_id,
  })
  if (error) throw new Error(error.message)
  return data?.[0] || null
}

export async function getFolhaPagamento(mes?: string) {
  const supabase = createClient()
  let query = supabase.from('folha_pagamento')
    .select(`*, funcionario:funcionarios(id, nome, cargo)`)
  if (mes) query = query.eq('mes', mes)
  const { data, error } = await query.order('funcionario(nome)')
  if (error) throw new Error(error.message)
  return data || []
}
