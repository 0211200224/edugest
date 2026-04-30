-- ============================================================
-- EduGest v2.0 — Schema Inicial Completo
-- Moçambique: 1ª-12ª Classe, 3 Trimestres, Notas 0-20
-- Single-school, classes/disciplinas personalizáveis
-- ============================================================

-- Extensão UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ════════════════════════════════════════════════════════════
-- 1. ESCOLA
-- ════════════════════════════════════════════════════════════
CREATE TABLE escolas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  nuit TEXT,
  endereco TEXT,
  provincia TEXT DEFAULT 'Maputo',
  telefone TEXT,
  email TEXT,
  ano_lectivo TEXT DEFAULT '2026',
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ════════════════════════════════════════════════════════════
-- 2. PROFILES (extends auth.users)
-- ════════════════════════════════════════════════════════════
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  nome TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN (
    'admin', 'diretor', 'secretaria', 'professor', 'rh', 'pais', 'aluno'
  )),
  escola_id UUID REFERENCES escolas(id),
  avatar_url TEXT,
  telefone TEXT,
  activo BOOLEAN DEFAULT TRUE,
  ultimo_acesso TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ════════════════════════════════════════════════════════════
-- 3. SALAS
-- ════════════════════════════════════════════════════════════
CREATE TABLE salas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  capacidade INTEGER NOT NULL DEFAULT 40,
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  activa BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ════════════════════════════════════════════════════════════
-- 4. CLASSES (níveis: 1ª-12ª, personalizáveis)
-- ════════════════════════════════════════════════════════════
CREATE TABLE classes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,              -- Ex: '1ª Classe', '10ª Classe'
  ordem INTEGER NOT NULL,          -- 1-12
  ciclo TEXT NOT NULL CHECK (ciclo IN ('Primário', 'Secundário')),
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ════════════════════════════════════════════════════════════
-- 5. TURMAS (instâncias: 10A, 10B, 10C...)
-- ════════════════════════════════════════════════════════════
CREATE TABLE turmas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,              -- Ex: '10A', '1B'
  classe_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  turno TEXT NOT NULL CHECK (turno IN ('Matutino', 'Vespertino', 'Nocturno')),
  sala_id UUID REFERENCES salas(id),
  vagas INTEGER NOT NULL DEFAULT 45,
  ano_lectivo TEXT NOT NULL DEFAULT '2026',
  director_turma_id UUID,          -- FK to funcionarios (set later)
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ════════════════════════════════════════════════════════════
-- 6. DISCIPLINAS (personalizáveis, vinculadas a classes)
-- ════════════════════════════════════════════════════════════
CREATE TABLE disciplinas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  horas_semanais INTEGER DEFAULT 3,
  tipo TEXT NOT NULL CHECK (tipo IN ('Obrigatória', 'Opcional')) DEFAULT 'Obrigatória',
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Relação N:N — quais disciplinas pertencem a quais classes
CREATE TABLE classe_disciplinas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  classe_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  disciplina_id UUID REFERENCES disciplinas(id) ON DELETE CASCADE,
  UNIQUE(classe_id, disciplina_id)
);

-- ════════════════════════════════════════════════════════════
-- 7. ALUNOS
-- ════════════════════════════════════════════════════════════
CREATE TABLE alunos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  data_nascimento DATE,
  genero TEXT CHECK (genero IN ('M', 'F')),
  doc_tipo TEXT DEFAULT 'BI',      -- BI, Passaporte, Certidão
  doc_numero TEXT,
  endereco TEXT,
  telefone TEXT,
  email TEXT,
  -- Encarregado de educação
  enc_nome TEXT,
  enc_telefone TEXT,
  enc_email TEXT,
  enc_parentesco TEXT,             -- Pai, Mãe, Tutor, Outro
  -- Ligação ao portal
  profile_id UUID REFERENCES profiles(id),  -- Se tiver conta no portal
  enc_profile_id UUID REFERENCES profiles(id), -- Conta do encarregado
  -- Meta
  foto_url TEXT,
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  activo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ════════════════════════════════════════════════════════════
-- 8. MATRÍCULAS
-- ════════════════════════════════════════════════════════════
CREATE TABLE matriculas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  aluno_id UUID REFERENCES alunos(id) ON DELETE CASCADE,
  turma_id UUID REFERENCES turmas(id) ON DELETE CASCADE,
  ano_lectivo TEXT NOT NULL DEFAULT '2026',
  numero_matricula TEXT,           -- Gerado auto: ESC-2026-0001
  status TEXT NOT NULL CHECK (status IN (
    'Activa', 'Transferida', 'Cancelada', 'Concluída'
  )) DEFAULT 'Activa',
  data_matricula DATE DEFAULT CURRENT_DATE,
  observacoes TEXT,
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(aluno_id, turma_id, ano_lectivo)
);

-- ════════════════════════════════════════════════════════════
-- 9. FATURAS / PAGAMENTOS
-- ════════════════════════════════════════════════════════════
CREATE TABLE faturas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  aluno_id UUID REFERENCES alunos(id) ON DELETE CASCADE,
  matricula_id UUID REFERENCES matriculas(id) ON DELETE SET NULL,
  tipo TEXT NOT NULL CHECK (tipo IN (
    'Matrícula', 'Mensal', 'Exame', 'Livros', 'Uniforme', 'Extra'
  )),
  descricao TEXT,                  -- Ex: 'Mensalidade Março 2026'
  valor DECIMAL(10,2) NOT NULL,
  status TEXT NOT NULL CHECK (status IN (
    'Pendente', 'Pago', 'Em Atraso', 'Cancelado'
  )) DEFAULT 'Pendente',
  data_vencimento DATE NOT NULL,
  data_pagamento DATE,
  metodo_pagamento TEXT CHECK (metodo_pagamento IN (
    'Dinheiro', 'M-Pesa', 'Transferência', NULL
  )),
  referencia TEXT,                 -- Ref. M-Pesa, nº transferência
  recibo_url TEXT,
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ════════════════════════════════════════════════════════════
-- 10. NÍVEIS SALARIAIS
-- ════════════════════════════════════════════════════════════
CREATE TABLE niveis_salariais (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nivel INTEGER NOT NULL UNIQUE,   -- 1-6
  nome TEXT NOT NULL,               -- Auxiliar, Administrativo, etc.
  valor DECIMAL(10,2) NOT NULL,     -- 8500, 12000, 18000, 22000, 28000, 35000
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ════════════════════════════════════════════════════════════
-- 11. FUNCIONÁRIOS
-- ════════════════════════════════════════════════════════════
CREATE TABLE funcionarios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id),
  nome TEXT NOT NULL,
  cargo TEXT NOT NULL,             -- Professor, Administrativo, Auxiliar, etc.
  nivel_salarial_id UUID REFERENCES niveis_salariais(id),
  salario_base DECIMAL(10,2),
  data_admissao DATE,
  doc_numero TEXT,
  telefone TEXT,
  email TEXT,
  activo BOOLEAN DEFAULT TRUE,
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- FK turma.director_turma → funcionarios
ALTER TABLE turmas
  ADD CONSTRAINT fk_director_turma
  FOREIGN KEY (director_turma_id) REFERENCES funcionarios(id);

-- ════════════════════════════════════════════════════════════
-- 12. VÍNCULOS (Professor ↔ Disciplina ↔ Turma)
-- ════════════════════════════════════════════════════════════
CREATE TABLE vinculos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  funcionario_id UUID REFERENCES funcionarios(id) ON DELETE CASCADE,
  disciplina_id UUID REFERENCES disciplinas(id) ON DELETE CASCADE,
  turma_id UUID REFERENCES turmas(id) ON DELETE CASCADE,
  ano_lectivo TEXT NOT NULL DEFAULT '2026',
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(funcionario_id, disciplina_id, turma_id, ano_lectivo)
);

-- ════════════════════════════════════════════════════════════
-- 13. NOTAS (Sistema MZ: AC1-3, MAC, AS, NT, NF)
-- ════════════════════════════════════════════════════════════
CREATE TABLE notas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  aluno_id UUID REFERENCES alunos(id) ON DELETE CASCADE,
  disciplina_id UUID REFERENCES disciplinas(id) ON DELETE CASCADE,
  turma_id UUID REFERENCES turmas(id) ON DELETE CASCADE,
  trimestre TEXT NOT NULL CHECK (trimestre IN ('1T', '2T', '3T')),
  ano_lectivo TEXT NOT NULL DEFAULT '2026',
  -- Avaliações Contínuas (0-20)
  ac1 DECIMAL(4,1) CHECK (ac1 IS NULL OR (ac1 >= 0 AND ac1 <= 20)),
  ac2 DECIMAL(4,1) CHECK (ac2 IS NULL OR (ac2 >= 0 AND ac2 <= 20)),
  ac3 DECIMAL(4,1) CHECK (ac3 IS NULL OR (ac3 >= 0 AND ac3 <= 20)),
  -- Média das ACs (calculado)
  mac DECIMAL(4,1),
  -- Avaliação Sistemática / Prova Provincial
  as_nota DECIMAL(4,1) CHECK (as_nota IS NULL OR (as_nota >= 0 AND as_nota <= 20)),
  -- Nota Trimestral = (MAC + AS + AS) / 3 (calculado)
  nt DECIMAL(4,1),
  -- Nota Final = média(NT1, NT2, NT3) (calculado ao final do ano)
  nf DECIMAL(4,1),
  -- Observações
  observacoes TEXT,
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(aluno_id, disciplina_id, trimestre, ano_lectivo)
);

-- ════════════════════════════════════════════════════════════
-- 14. FREQUÊNCIA
-- ════════════════════════════════════════════════════════════
CREATE TABLE frequencia (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  aluno_id UUID REFERENCES alunos(id) ON DELETE CASCADE,
  disciplina_id UUID REFERENCES disciplinas(id) ON DELETE CASCADE,
  turma_id UUID REFERENCES turmas(id) ON DELETE CASCADE,
  data DATE NOT NULL,
  presente BOOLEAN NOT NULL DEFAULT TRUE,
  justificacao TEXT,
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(aluno_id, disciplina_id, data)
);

-- ════════════════════════════════════════════════════════════
-- 15. DESPESAS
-- ════════════════════════════════════════════════════════════
CREATE TABLE despesas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  categoria TEXT NOT NULL,
  descricao TEXT,
  valor DECIMAL(10,2) NOT NULL,
  data DATE NOT NULL DEFAULT CURRENT_DATE,
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ════════════════════════════════════════════════════════════
-- 16. FOLHA DE PAGAMENTO
-- ════════════════════════════════════════════════════════════
CREATE TABLE folha_pagamento (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  funcionario_id UUID REFERENCES funcionarios(id) ON DELETE CASCADE,
  mes TEXT NOT NULL,               -- '2026-03'
  salario_bruto DECIMAL(10,2) NOT NULL,
  inss DECIMAL(10,2) NOT NULL,     -- 7%
  gratificacoes DECIMAL(10,2) DEFAULT 0,
  decimo_terceiro DECIMAL(10,2) DEFAULT 0,
  descontos DECIMAL(10,2) DEFAULT 0,
  salario_liquido DECIMAL(10,2) NOT NULL,
  processada BOOLEAN DEFAULT FALSE,
  data_processamento TIMESTAMPTZ,
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(funcionario_id, mes)
);

-- ════════════════════════════════════════════════════════════
-- 17. ACTIVIDADES / LOG
-- ════════════════════════════════════════════════════════════
CREATE TABLE actividades (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tipo TEXT NOT NULL CHECK (tipo IN (
    'matricula', 'pagamento', 'nota', 'frequencia',
    'funcionario', 'config', 'alerta', 'documento'
  )),
  descricao TEXT NOT NULL,
  entidade_tipo TEXT,              -- 'aluno', 'fatura', 'funcionario', etc.
  entidade_id UUID,
  user_id UUID REFERENCES profiles(id),
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ════════════════════════════════════════════════════════════
-- ÍNDICES para performance
-- ════════════════════════════════════════════════════════════
CREATE INDEX idx_alunos_escola ON alunos(escola_id);
CREATE INDEX idx_matriculas_aluno ON matriculas(aluno_id);
CREATE INDEX idx_matriculas_turma ON matriculas(turma_id);
CREATE INDEX idx_matriculas_ano ON matriculas(ano_lectivo);
CREATE INDEX idx_faturas_aluno ON faturas(aluno_id);
CREATE INDEX idx_faturas_status ON faturas(status);
CREATE INDEX idx_faturas_vencimento ON faturas(data_vencimento);
CREATE INDEX idx_notas_aluno ON notas(aluno_id);
CREATE INDEX idx_notas_disciplina ON notas(disciplina_id);
CREATE INDEX idx_notas_trimestre ON notas(trimestre);
CREATE INDEX idx_frequencia_aluno ON frequencia(aluno_id);
CREATE INDEX idx_frequencia_data ON frequencia(data);
CREATE INDEX idx_vinculos_func ON vinculos(funcionario_id);
CREATE INDEX idx_vinculos_turma ON vinculos(turma_id);
CREATE INDEX idx_actividades_escola ON actividades(escola_id);
CREATE INDEX idx_actividades_created ON actividades(created_at DESC);
CREATE INDEX idx_turmas_classe ON turmas(classe_id);
CREATE INDEX idx_classe_disciplinas_classe ON classe_disciplinas(classe_id);

-- ════════════════════════════════════════════════════════════
-- TRIGGERS: updated_at automático
-- ════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_escolas_updated BEFORE UPDATE ON escolas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_alunos_updated BEFORE UPDATE ON alunos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_faturas_updated BEFORE UPDATE ON faturas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_notas_updated BEFORE UPDATE ON notas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_funcionarios_updated BEFORE UPDATE ON funcionarios
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
