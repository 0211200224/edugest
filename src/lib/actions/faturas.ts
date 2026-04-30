'use server'

import { createClient } from '@/lib/supabase/server'
import type { PagamentoFormData } from '@/types'

export async function getFaturas(filters?: {
  search?: string
  status?: string
  tipo?: string
  aluno_id?: string
}) {
  const supabase = createClient()
  let query = supabase
    .from('faturas')
    .select(`*, aluno:alunos(id, nome, doc_numero)`)
    .order('data_vencimento', { ascending: false })

  if (filters?.search) {
    query = query.ilike('aluno.nome', `%${filters.search}%`)
  }
  if (filters?.status && filters.status !== 'all') {
    query = query.eq('status', filters.status)
  }
  if (filters?.tipo && filters.tipo !== 'all') {
    query = query.eq('tipo', filters.tipo)
  }
  if (filters?.aluno_id) {
    query = query.eq('aluno_id', filters.aluno_id)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data || []
}

export async function registarPagamento(formData: PagamentoFormData) {
  const supabase = createClient()
  const { data: profile } = await supabase
    .from('profiles').select('escola_id').single()

  if (!profile?.escola_id) throw new Error('Escola não encontrada')

  // Update each fatura
  for (const faturaId of formData.fatura_ids) {
    const { error } = await supabase
      .from('faturas')
      .update({
        status: 'Pago',
        data_pagamento: formData.data_pagamento,
        metodo_pagamento: formData.metodo_pagamento,
        referencia: formData.referencia || null,
      })
      .eq('id', faturaId)

    if (error) throw new Error(error.message)
  }

  // Get total for activity log
  const { data: faturas } = await supabase
    .from('faturas')
    .select('valor, aluno:alunos(nome)')
    .in('id', formData.fatura_ids)

  const total = (faturas || []).reduce((s, f) => s + Number(f.valor), 0)
  const alunoNome = faturas?.[0]?.aluno?.nome || 'Aluno'

  await supabase.from('actividades').insert({
    tipo: 'pagamento',
    descricao: `${total.toFixed(2)} MT recebido — ${alunoNome} (${formData.metodo_pagamento})`,
    entidade_tipo: 'fatura',
    escola_id: profile.escola_id,
  })

  return { success: true, total }
}

export async function getDespesas() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('despesas')
    .select('*')
    .order('data', { ascending: false })

  if (error) throw new Error(error.message)
  return data || []
}

export async function createDespesa(despesa: {
  categoria: string
  descricao: string
  valor: number
  data: string
}) {
  const supabase = createClient()
  const { data: profile } = await supabase
    .from('profiles').select('escola_id').single()

  if (!profile?.escola_id) throw new Error('Escola não encontrada')

  const { error } = await supabase.from('despesas').insert({
    ...despesa,
    escola_id: profile.escola_id,
  })

  if (error) throw new Error(error.message)
}

export async function getFaturasByAluno(alunoId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('faturas')
    .select('*')
    .eq('aluno_id', alunoId)
    .order('data_vencimento')

  if (error) throw new Error(error.message)
  return data || []
}
