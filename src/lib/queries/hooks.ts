'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDashboardMetrics, getRecentActivities } from '@/lib/actions/dashboard'
import { getAlunos, getAlunoById, createAluno, getAlunosByTurma } from '@/lib/actions/alunos'
import { getFaturas, registarPagamento, getDespesas, createDespesa, getFaturasByAluno } from '@/lib/actions/faturas'
import { getNotas, upsertNota, getNotasAluno, getFrequencia, registarFrequencia, getFrequenciaSummary } from '@/lib/actions/notas'
import { getFuncionarios, createFuncionario, getNiveisSalariais, processarFolha, getFolhaPagamento } from '@/lib/actions/funcionarios'
import { getTurmas, getClasses, getDisciplinas, getSalas, getEscola, getVinculos, createVinculo, deleteVinculo } from '@/lib/actions/config'
import { getUsers, createUser, toggleUserActive } from '@/lib/actions/users'
import type { AlunoFormData, FuncionarioFormData, PagamentoFormData } from '@/types'

// ── Dashboard ─────────────────────────────────────────
export function useDashboardMetrics() {
  return useQuery({ queryKey: ['dashboard-metrics'], queryFn: getDashboardMetrics })
}

export function useRecentActivities(limit = 10) {
  return useQuery({ queryKey: ['activities', limit], queryFn: () => getRecentActivities(limit) })
}

// ── Alunos ────────────────────────────────────────────
export function useAlunos(filters?: { search?: string; turma_id?: string; activo?: boolean }) {
  return useQuery({ queryKey: ['alunos', filters], queryFn: () => getAlunos(filters) })
}

export function useAluno(id: string) {
  return useQuery({ queryKey: ['aluno', id], queryFn: () => getAlunoById(id), enabled: !!id })
}

export function useAlunosByTurma(turmaId: string) {
  return useQuery({ queryKey: ['alunos-turma', turmaId], queryFn: () => getAlunosByTurma(turmaId), enabled: !!turmaId })
}

export function useCreateAluno() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: AlunoFormData) => createAluno(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['alunos'] })
      qc.invalidateQueries({ queryKey: ['dashboard-metrics'] })
    },
  })
}

// ── Faturas ───────────────────────────────────────────
export function useFaturas(filters?: { search?: string; status?: string; tipo?: string; aluno_id?: string }) {
  return useQuery({ queryKey: ['faturas', filters], queryFn: () => getFaturas(filters) })
}

export function useFaturasByAluno(alunoId: string) {
  return useQuery({ queryKey: ['faturas-aluno', alunoId], queryFn: () => getFaturasByAluno(alunoId), enabled: !!alunoId })
}

export function useRegistarPagamento() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: PagamentoFormData) => registarPagamento(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['faturas'] })
      qc.invalidateQueries({ queryKey: ['dashboard-metrics'] })
      qc.invalidateQueries({ queryKey: ['activities'] })
    },
  })
}

export function useDespesas() {
  return useQuery({ queryKey: ['despesas'], queryFn: getDespesas })
}

export function useCreateDespesa() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createDespesa,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['despesas'] })
      qc.invalidateQueries({ queryKey: ['dashboard-metrics'] })
    },
  })
}

// ── Notas ─────────────────────────────────────────────
export function useNotas(filters?: { turma_id?: string; disciplina_id?: string; trimestre?: string; aluno_id?: string }) {
  return useQuery({ queryKey: ['notas', filters], queryFn: () => getNotas(filters) })
}

export function useNotasAluno(alunoId: string) {
  return useQuery({ queryKey: ['notas-aluno', alunoId], queryFn: () => getNotasAluno(alunoId), enabled: !!alunoId })
}

export function useUpsertNota() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: upsertNota,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notas'] }),
  })
}

// ── Frequência ────────────────────────────────────────
export function useFrequencia(filters?: { turma_id?: string; disciplina_id?: string; aluno_id?: string }) {
  return useQuery({ queryKey: ['frequencia', filters], queryFn: () => getFrequencia(filters) })
}

export function useRegistarFrequencia() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: registarFrequencia,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['frequencia'] }),
  })
}

export function useFrequenciaSummary(filters: { turma_id: string; disciplina_id?: string }) {
  return useQuery({ 
    queryKey: ['frequencia-summary', filters], 
    queryFn: () => getFrequenciaSummary(filters),
    enabled: !!filters.turma_id 
  })
}

// ── Funcionários / RH ─────────────────────────────────
export function useFuncionarios(filters?: { search?: string; cargo?: string; activo?: boolean }) {
  return useQuery({ queryKey: ['funcionarios', filters], queryFn: () => getFuncionarios(filters) })
}

export function useCreateFuncionario() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: FuncionarioFormData) => createFuncionario(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['funcionarios'] })
      qc.invalidateQueries({ queryKey: ['dashboard-metrics'] })
    },
  })
}

export function useNiveisSalariais() {
  return useQuery({ queryKey: ['niveis-salariais'], queryFn: getNiveisSalariais })
}

export function useFolhaPagamento(mes?: string) {
  return useQuery({ queryKey: ['folha', mes], queryFn: () => getFolhaPagamento(mes) })
}

export function useProcessarFolha() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: processarFolha,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['folha'] }),
  })
}

// ── Config ────────────────────────────────────────────
export function useTurmas(classeId?: string) {
  return useQuery({ queryKey: ['turmas', classeId], queryFn: () => getTurmas(classeId ? { classe_id: classeId } : undefined) })
}

export function useClasses() {
  return useQuery({ queryKey: ['classes'], queryFn: getClasses })
}

export function useDisciplinas(classeId?: string) {
  return useQuery({ queryKey: ['disciplinas', classeId], queryFn: () => getDisciplinas(classeId) })
}

export function useSalas() {
  return useQuery({ queryKey: ['salas'], queryFn: getSalas })
}

export function useEscola() {
  return useQuery({ queryKey: ['escola'], queryFn: getEscola })
}

export function useVinculos() {
  return useQuery({ queryKey: ['vinculos'], queryFn: getVinculos })
}

export function useCreateVinculo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createVinculo,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vinculos'] }),
  })
}

export function useDeleteVinculo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: deleteVinculo,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vinculos'] }),
  })
}

// ── Users ─────────────────────────────────────────────
export function useUsers() {
  return useQuery({ queryKey: ['users'], queryFn: getUsers })
}

export function useCreateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  })
}

export function useToggleUserActive() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, activo }: { userId: string; activo: boolean }) => toggleUserActive(userId, activo),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  })
}
