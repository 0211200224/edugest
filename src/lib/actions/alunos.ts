'use server'

import { createClient } from '@/lib/supabase/server'
import type { Aluno, AlunoFormData } from '@/types'

export async function getAlunos(filters?: {
  search?: string
  turma_id?: string
  activo?: boolean
}) {
  const supabase = createClient()
  let query = supabase
    .from('alunos')
    .select(`
      *,
      matricula_activa:matriculas!inner(
        id, turma_id, ano_lectivo, status, numero_matricula, data_matricula,
        turma:turmas(id, nome, classe:classes(id, nome, ordem, ciclo))
      )
    `)
    .order('nome')

  if (filters?.search) {
    query = query.or(`nome.ilike.%${filters.search}%,doc_numero.ilike.%${filters.search}%`)
  }
  if (filters?.turma_id) {
    query = query.eq('matriculas.turma_id', filters.turma_id)
  }
  if (filters?.activo !== undefined) {
    query = query.eq('activo', filters.activo)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data || []
}

export async function getAlunoById(id: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('alunos')
    .select(`
      *,
      matriculas(
        id, turma_id, ano_lectivo, status, numero_matricula, data_matricula,
        turma:turmas(id, nome, classe:classes(id, nome, ordem, ciclo))
      )
    `)
    .eq('id', id)
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function createAluno(formData: AlunoFormData) {
  const supabase = createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('escola_id')
    .single()

  if (!profile?.escola_id) throw new Error('Escola não encontrada')

  // 1. Create aluno
  const { data: aluno, error: alunoError } = await supabase
    .from('alunos')
    .insert({
      nome: formData.nome,
      data_nascimento: formData.data_nascimento || null,
      genero: formData.genero || null,
      doc_numero: formData.doc_numero || null,
      endereco: formData.endereco || null,
      telefone: formData.telefone || null,
      email: formData.email || null,
      enc_nome: formData.enc_nome || null,
      enc_telefone: formData.enc_telefone || null,
      enc_email: formData.enc_email || null,
      enc_parentesco: formData.enc_parentesco || null,
      escola_id: profile.escola_id,
    })
    .select()
    .single()

  if (alunoError) throw new Error(alunoError.message)

  // 2. Create matrícula (triggers auto-generate faturas)
  const { error: matError } = await supabase
    .from('matriculas')
    .insert({
      aluno_id: aluno.id,
      turma_id: formData.turma_id,
      escola_id: profile.escola_id,
    })

  if (matError) throw new Error(matError.message)

  return aluno
}

export async function updateAluno(id: string, data: Partial<Aluno>) {
  const supabase = createClient()
  const { error } = await supabase
    .from('alunos')
    .update(data)
    .eq('id', id)

  if (error) throw new Error(error.message)
}

export async function getAlunosByTurma(turmaId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('matriculas')
    .select(`
      aluno:alunos(id, nome, doc_numero, genero, data_nascimento, enc_nome, foto_url, activo)
    `)
    .eq('turma_id', turmaId)
    .eq('status', 'Activa')
    .order('aluno(nome)')

  if (error) throw new Error(error.message)
  return (data || []).map(d => d.aluno).filter(Boolean)
}
