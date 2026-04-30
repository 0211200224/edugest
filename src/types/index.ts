// ============================================================
// EduGest v2.0 — Type Definitions
// Moçambique: 1ª-12ª, 3 Trimestres, Notas 0-20
// ============================================================

// ── Roles ─────────────────────────────────────────────────
export type Role = 'admin' | 'diretor' | 'secretaria' | 'professor' | 'rh' | 'pais' | 'aluno'
export type Ciclo = 'Primário' | 'Secundário'
export type Turno = 'Matutino' | 'Vespertino' | 'Nocturno'
export type Trimestre = '1T' | '2T' | '3T'

// ── Status Types ──────────────────────────────────────────
export type MatriculaStatus = 'Activa' | 'Transferida' | 'Cancelada' | 'Concluída'
export type FaturaStatus = 'Pendente' | 'Pago' | 'Em Atraso' | 'Cancelado'
export type FaturaTipo = 'Matrícula' | 'Mensal' | 'Exame' | 'Livros' | 'Uniforme' | 'Extra'
export type MetodoPagamento = 'Dinheiro' | 'M-Pesa' | 'Transferência'
export type DisciplinaTipo = 'Obrigatória' | 'Opcional'
export type Situacao = 'Aprovado' | 'Exame' | 'Reprovado'
export type Genero = 'M' | 'F'

// ── Entities ──────────────────────────────────────────────

export type Escola = {
  id: string
  nome: string
  nuit: string | null
  endereco: string | null
  provincia: string
  telefone: string | null
  email: string | null
  ano_lectivo: string
  logo_url: string | null
  created_at: string
  updated_at: string
}

export type Profile = {
  id: string
  nome: string
  email: string
  role: Role
  escola_id: string | null
  avatar_url: string | null
  telefone: string | null
  activo: boolean
  ultimo_acesso: string | null
  created_at: string
  updated_at: string
}

export type Sala = {
  id: string
  nome: string
  capacidade: number
  escola_id: string
  activa: boolean
  created_at: string
}

export type Classe = {
  id: string
  nome: string
  ordem: number
  ciclo: Ciclo
  escola_id: string
  created_at: string
  // Joined
  disciplinas?: Disciplina[]
}

export type Turma = {
  id: string
  nome: string
  classe_id: string
  turno: Turno
  sala_id: string | null
  vagas: number
  ano_lectivo: string
  director_turma_id: string | null
  escola_id: string
  created_at: string
  // Joined
  classe?: Classe
  sala?: Sala
  director_turma?: Funcionario
  _count?: { matriculas: number }
}

export type Disciplina = {
  id: string
  nome: string
  horas_semanais: number
  tipo: DisciplinaTipo
  escola_id: string
  created_at: string
}

export type ClasseDisciplina = {
  id: string
  classe_id: string
  disciplina_id: string
  // Joined
  disciplina?: Disciplina
  classe?: Classe
}

export type Aluno = {
  id: string
  nome: string
  data_nascimento: string | null
  genero: Genero | null
  doc_tipo: string
  doc_numero: string | null
  endereco: string | null
  telefone: string | null
  email: string | null
  enc_nome: string | null
  enc_telefone: string | null
  enc_email: string | null
  enc_parentesco: string | null
  profile_id: string | null
  enc_profile_id: string | null
  foto_url: string | null
  escola_id: string
  activo: boolean
  created_at: string
  updated_at: string
  // Joined
  matricula_activa?: Matricula
}

export type Matricula = {
  id: string
  aluno_id: string
  turma_id: string
  ano_lectivo: string
  numero_matricula: string | null
  status: MatriculaStatus
  data_matricula: string
  observacoes: string | null
  escola_id: string
  created_at: string
  // Joined
  aluno?: Aluno
  turma?: Turma
}

export type Fatura = {
  id: string
  aluno_id: string
  matricula_id: string | null
  tipo: FaturaTipo
  descricao: string | null
  valor: number
  status: FaturaStatus
  data_vencimento: string
  data_pagamento: string | null
  metodo_pagamento: MetodoPagamento | null
  referencia: string | null
  recibo_url: string | null
  escola_id: string
  created_at: string
  updated_at: string
  // Joined
  aluno?: Aluno
}

export type NivelSalarial = {
  id: string
  nivel: number
  nome: string
  valor: number
  escola_id: string
  created_at: string
}

export type Funcionario = {
  id: string
  profile_id: string | null
  nome: string
  cargo: string
  nivel_salarial_id: string | null
  salario_base: number | null
  data_admissao: string | null
  doc_numero: string | null
  telefone: string | null
  email: string | null
  activo: boolean
  escola_id: string
  created_at: string
  updated_at: string
  // Joined
  nivel_salarial?: NivelSalarial
}

export type Vinculo = {
  id: string
  funcionario_id: string
  disciplina_id: string
  turma_id: string
  ano_lectivo: string
  escola_id: string
  created_at: string
  // Joined
  funcionario?: Funcionario
  disciplina?: Disciplina
  turma?: Turma
}

export type Nota = {
  id: string
  aluno_id: string
  disciplina_id: string
  turma_id: string
  trimestre: Trimestre
  ano_lectivo: string
  ac1: number | null
  ac2: number | null
  ac3: number | null
  mac: number | null
  as_nota: number | null
  nt: number | null
  nf: number | null
  observacoes: string | null
  escola_id: string
  created_at: string
  updated_at: string
  // Joined
  aluno?: Aluno
  disciplina?: Disciplina
}

export type Frequencia = {
  id: string
  aluno_id: string
  disciplina_id: string
  turma_id: string
  data: string
  presente: boolean
  justificacao: string | null
  escola_id: string
  created_at: string
}

export type Despesa = {
  id: string
  categoria: string
  descricao: string | null
  valor: number
  data: string
  escola_id: string
  created_at: string
}

export type FolhaPagamento = {
  id: string
  funcionario_id: string
  mes: string
  salario_bruto: number
  inss: number
  gratificacoes: number
  decimo_terceiro: number
  descontos: number
  salario_liquido: number
  processada: boolean
  data_processamento: string | null
  escola_id: string
  created_at: string
  // Joined
  funcionario?: Funcionario
}

export type Actividade = {
  id: string
  tipo: 'matricula' | 'pagamento' | 'nota' | 'frequencia' | 'funcionario' | 'config' | 'alerta' | 'documento'
  descricao: string
  entidade_tipo: string | null
  entidade_id: string | null
  user_id: string | null
  escola_id: string
  created_at: string
}

// ── Dashboard Metrics ────────────────────────────────────
export type DashboardMetrics = {
  total_alunos: number
  total_turmas: number
  total_funcionarios: number
  matriculas_activas: number
  faturas_pendentes: number
  valor_pendente: number
  faturas_atraso: number
  valor_atraso: number
  receita_mes: number
  despesas_mes: number
}

// ── Frequência Summary ──────────────────────────────────
export type FrequenciaSummary = {
  aluno_id: string
  aluno_nome: string
  total_aulas: number
  presencas: number
  percentagem: number
  em_risco: boolean  // < 75%
}

// ── Nota Final Result ───────────────────────────────────
export type NotaFinalResult = {
  nota_final: number | null
  situacao: Situacao | null
  nt1: number | null
  nt2: number | null
  nt3: number | null
}

// ── Form Types ──────────────────────────────────────────
export type AlunoFormData = {
  nome: string
  data_nascimento?: string
  genero?: Genero
  doc_numero?: string
  endereco?: string
  telefone?: string
  email?: string
  enc_nome?: string
  enc_telefone?: string
  enc_email?: string
  enc_parentesco?: string
  turma_id: string  // For enrollment
}

export type FuncionarioFormData = {
  nome: string
  cargo: string
  nivel_salarial_id: string
  data_admissao?: string
  doc_numero?: string
  telefone?: string
  email?: string
}

export type PagamentoFormData = {
  fatura_ids: string[]
  metodo_pagamento: MetodoPagamento
  data_pagamento: string
  referencia?: string
}