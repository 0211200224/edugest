'use server'

import { createClient } from '@/lib/supabase/server'

export async function getTurmas(filters?: { classe_id?: string }) {
  const supabase = createClient()
  let query = supabase.from('turmas').select(`
    *, classe:classes(id, nome, ordem, ciclo),
    sala:salas(id, nome, capacidade)
  `).order('classe(ordem),nome')

  if (filters?.classe_id) query = query.eq('classe_id', filters.classe_id)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data || []
}

export async function getClasses() {
  const supabase = createClient()
  const { data, error } = await supabase.from('classes').select('*').order('ordem')
  if (error) throw new Error(error.message)
  return data || []
}

export async function getDisciplinas(classeId?: string) {
  const supabase = createClient()
  if (classeId) {
    const { data, error } = await supabase
      .from('classe_disciplinas')
      .select(`disciplina:disciplinas(*)`)
      .eq('classe_id', classeId)
    if (error) throw new Error(error.message)
    return (data || []).map(d => d.disciplina).filter(Boolean)
  }
  const { data, error } = await supabase.from('disciplinas').select('*').order('nome')
  if (error) throw new Error(error.message)
  return data || []
}

export async function getSalas() {
  const supabase = createClient()
  const { data, error } = await supabase.from('salas').select('*').order('nome')
  if (error) throw new Error(error.message)
  return data || []
}

export async function getEscola() {
  const supabase = createClient()
  const { data: profile } = await supabase.from('profiles').select('escola_id').single()
  if (!profile?.escola_id) return null

  const { data, error } = await supabase.from('escolas').select('*').eq('id', profile.escola_id).single()
  if (error) return null
  return data
}

export async function updateEscola(id: string, updates: Record<string, unknown>) {
  const supabase = createClient()
  const { error } = await supabase.from('escolas').update(updates).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function getVinculos() {
  const supabase = createClient()
  const { data, error } = await supabase.from('vinculos').select(`
    *, funcionario:funcionarios(id, nome, cargo),
    disciplina:disciplinas(id, nome),
    turma:turmas(id, nome, classe:classes(nome))
  `).order('funcionario(nome)')
  if (error) throw new Error(error.message)
  return data || []
}

export async function createVinculo(v: {
  funcionario_id: string; disciplina_id: string; turma_id: string
}) {
  const supabase = createClient()
  const { data: profile } = await supabase.from('profiles').select('escola_id').single()
  if (!profile?.escola_id) throw new Error('Escola não encontrada')

  const { error } = await supabase.from('vinculos').insert({
    ...v, ano_lectivo: '2026', escola_id: profile.escola_id,
  })
  if (error) throw new Error(error.message)
}

export async function deleteVinculo(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('vinculos').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function createTurma(turma: {
  nome: string; classe_id: string; turno: string; sala_id?: string; vagas?: number
}) {
  const supabase = createClient()
  const { data: profile } = await supabase.from('profiles').select('escola_id').single()
  if (!profile?.escola_id) throw new Error('Escola não encontrada')

  const { error } = await supabase.from('turmas').insert({
    ...turma, ano_lectivo: '2026', escola_id: profile.escola_id,
  })
  if (error) throw new Error(error.message)
}

export async function createSala(sala: { nome: string; capacidade: number }) {
  const supabase = createClient()
  const { data: profile } = await supabase.from('profiles').select('escola_id').single()
  if (!profile?.escola_id) throw new Error('Escola não encontrada')

  const { error } = await supabase.from('salas').insert({
    ...sala, escola_id: profile.escola_id,
  })
  if (error) throw new Error(error.message)
}

export async function createDisciplina(disc: {
  nome: string; horas_semanais: number; tipo?: string
}) {
  const supabase = createClient()
  const { data: profile } = await supabase.from('profiles').select('escola_id').single()
  if (!profile?.escola_id) throw new Error('Escola não encontrada')

  const { error } = await supabase.from('disciplinas').insert({
    ...disc, tipo: disc.tipo || 'Obrigatória', escola_id: profile.escola_id,
  })
  if (error) throw new Error(error.message)
}
