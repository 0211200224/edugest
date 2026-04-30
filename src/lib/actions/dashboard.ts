'use server'

import { createClient } from '@/lib/supabase/server'
import type { DashboardMetrics } from '@/types'

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const supabase = createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('escola_id')
    .single()

  if (!profile?.escola_id) {
    return {
      total_alunos: 0, total_turmas: 0, total_funcionarios: 0,
      matriculas_activas: 0, faturas_pendentes: 0, valor_pendente: 0,
      faturas_atraso: 0, valor_atraso: 0, receita_mes: 0, despesas_mes: 0,
    }
  }

  const escolaId = profile.escola_id

  const [alunos, turmas, funcs, matActivas, fatPend, fatAtraso, receitaMes, despMes] =
    await Promise.all([
      supabase.from('alunos').select('id', { count: 'exact', head: true })
        .eq('escola_id', escolaId).eq('activo', true),
      supabase.from('turmas').select('id', { count: 'exact', head: true })
        .eq('escola_id', escolaId),
      supabase.from('funcionarios').select('id', { count: 'exact', head: true })
        .eq('escola_id', escolaId).eq('activo', true),
      supabase.from('matriculas').select('id', { count: 'exact', head: true })
        .eq('escola_id', escolaId).eq('status', 'Activa'),
      supabase.from('faturas').select('valor')
        .eq('escola_id', escolaId).in('status', ['Pendente', 'Em Atraso']),
      supabase.from('faturas').select('valor')
        .eq('escola_id', escolaId).eq('status', 'Em Atraso'),
      supabase.from('faturas').select('valor')
        .eq('escola_id', escolaId).eq('status', 'Pago')
        .gte('data_pagamento', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]),
      supabase.from('despesas').select('valor')
        .eq('escola_id', escolaId)
        .gte('data', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]),
    ])

  const sumValues = (data: { valor: number }[] | null) =>
    (data || []).reduce((s, r) => s + Number(r.valor), 0)

  return {
    total_alunos: alunos.count || 0,
    total_turmas: turmas.count || 0,
    total_funcionarios: funcs.count || 0,
    matriculas_activas: matActivas.count || 0,
    faturas_pendentes: (fatPend.data || []).length,
    valor_pendente: sumValues(fatPend.data),
    faturas_atraso: (fatAtraso.data || []).length,
    valor_atraso: sumValues(fatAtraso.data),
    receita_mes: sumValues(receitaMes.data),
    despesas_mes: sumValues(despMes.data),
  }
}

export async function getRecentActivities(limit = 10) {
  const supabase = createClient()
  const { data } = await supabase
    .from('actividades')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  return data || []
}
