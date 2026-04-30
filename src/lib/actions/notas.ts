'use server'

import { createClient } from '@/lib/supabase/server'

export async function getNotas(filters?: {
  turma_id?: string
  disciplina_id?: string
  trimestre?: string
  aluno_id?: string
}) {
  const supabase = createClient()
  let query = supabase
    .from('notas')
    .select(`
      *,
      aluno:alunos(id, nome),
      disciplina:disciplinas(id, nome)
    `)

  if (filters?.turma_id) query = query.eq('turma_id', filters.turma_id)
  if (filters?.disciplina_id) query = query.eq('disciplina_id', filters.disciplina_id)
  if (filters?.trimestre) query = query.eq('trimestre', filters.trimestre)
  if (filters?.aluno_id) query = query.eq('aluno_id', filters.aluno_id)

  const { data, error } = await query.order('aluno(nome)')
  if (error) throw new Error(error.message)
  return data || []
}

export async function upsertNota(nota: {
  aluno_id: string
  disciplina_id: string
  turma_id: string
  trimestre: string
  ac1?: number | null
  ac2?: number | null
  ac3?: number | null
  as_nota?: number | null
}) {
  const supabase = createClient()
  const { data: profile } = await supabase
    .from('profiles').select('escola_id').single()

  if (!profile?.escola_id) throw new Error('Escola não encontrada')

  const { data, error } = await supabase
    .from('notas')
    .upsert(
      {
        ...nota,
        ano_lectivo: '2026',
        escola_id: profile.escola_id,
      },
      { onConflict: 'aluno_id,disciplina_id,trimestre,ano_lectivo' }
    )
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function calcularNotaFinal(alunoId: string, disciplinaId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .rpc('calcular_nota_final', {
      p_aluno_id: alunoId,
      p_disciplina_id: disciplinaId,
      p_ano_lectivo: '2026',
    })

  if (error) throw new Error(error.message)
  return data?.[0] || null
}

export async function getNotasAluno(alunoId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('notas')
    .select(`*, disciplina:disciplinas(id, nome)`)
    .eq('aluno_id', alunoId)
    .order('disciplina(nome)')

  if (error) throw new Error(error.message)
  return data || []
}

// ── Frequência ───────────────────────────────────────────

export async function getFrequencia(filters?: {
  turma_id?: string
  disciplina_id?: string
  data_inicio?: string
  data_fim?: string
  aluno_id?: string
}) {
  const supabase = createClient()
  let query = supabase
    .from('frequencia')
    .select(`*, aluno:alunos(id, nome)`)

  if (filters?.turma_id) query = query.eq('turma_id', filters.turma_id)
  if (filters?.disciplina_id) query = query.eq('disciplina_id', filters.disciplina_id)
  if (filters?.data_inicio) query = query.gte('data', filters.data_inicio)
  if (filters?.data_fim) query = query.lte('data', filters.data_fim)
  if (filters?.aluno_id) query = query.eq('aluno_id', filters.aluno_id)

  const { data, error } = await query.order('data', { ascending: false })
  if (error) throw new Error(error.message)
  return data || []
}

export async function getFrequenciaSummary(filters: { turma_id: string; disciplina_id?: string }) {
  const supabase = createClient()
  
  // For a production app, this would be a view or RPC for performance
  const { data, error } = await supabase
    .from('frequencia')
    .select('aluno_id, presente')
    .eq('turma_id', filters.turma_id)
    .match(filters.disciplina_id ? { disciplina_id: filters.disciplina_id } : {})

  if (error) throw new Error(error.message)

  const summary: Record<string, any> = {}
  
  data.forEach(f => {
    if (!summary[f.aluno_id]) {
      summary[f.aluno_id] = { 
        aluno_id: f.aluno_id, 
        total_aulas: 0, 
        presencas: 0 
      }
    }
    summary[f.aluno_id].total_aulas++
    if (f.presente) summary[f.aluno_id].presencas++
  })

  return Object.values(summary).map(s => ({
    ...s,
    percentagem: s.total_aulas > 0 ? (s.presencas / s.total_aulas) * 100 : 100,
    em_risco: s.total_aulas > 0 && (s.presencas / s.total_aulas) < 0.75
  }))
}

export async function registarFrequencia(registos: {
  aluno_id: string
  disciplina_id: string
  turma_id: string
  data: string
  presente: boolean
  justificacao?: string
}[]) {
  const supabase = createClient()
  const { data: profile } = await supabase
    .from('profiles').select('escola_id').single()

  if (!profile?.escola_id) throw new Error('Escola não encontrada')

  const { error } = await supabase
    .from('frequencia')
    .upsert(
      registos.map(r => ({ ...r, escola_id: profile.escola_id })),
      { onConflict: 'aluno_id,disciplina_id,data' }
    )

  if (error) throw new Error(error.message)
}
