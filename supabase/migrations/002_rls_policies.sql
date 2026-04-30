-- ============================================================
-- EduGest v2.0 — Row Level Security Policies
-- Segurança por role: admin/diretor/secretaria/professor/rh/pais/aluno
-- ============================================================

-- Habilitar RLS em todas as tabelas
ALTER TABLE escolas ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE salas ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE turmas ENABLE ROW LEVEL SECURITY;
ALTER TABLE disciplinas ENABLE ROW LEVEL SECURITY;
ALTER TABLE classe_disciplinas ENABLE ROW LEVEL SECURITY;
ALTER TABLE alunos ENABLE ROW LEVEL SECURITY;
ALTER TABLE matriculas ENABLE ROW LEVEL SECURITY;
ALTER TABLE faturas ENABLE ROW LEVEL SECURITY;
ALTER TABLE niveis_salariais ENABLE ROW LEVEL SECURITY;
ALTER TABLE funcionarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE vinculos ENABLE ROW LEVEL SECURITY;
ALTER TABLE notas ENABLE ROW LEVEL SECURITY;
ALTER TABLE frequencia ENABLE ROW LEVEL SECURITY;
ALTER TABLE despesas ENABLE ROW LEVEL SECURITY;
ALTER TABLE folha_pagamento ENABLE ROW LEVEL SECURITY;
ALTER TABLE actividades ENABLE ROW LEVEL SECURITY;

-- ════════════════════════════════════════════════════════════
-- Helper: obter role do user actual
-- ════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION get_user_escola_id()
RETURNS UUID AS $$
  SELECT escola_id FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_staff()
RETURNS BOOLEAN AS $$
  SELECT get_user_role() IN ('admin', 'diretor', 'secretaria', 'professor', 'rh');
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ════════════════════════════════════════════════════════════
-- ESCOLAS: admin pode tudo, staff lê
-- ════════════════════════════════════════════════════════════
CREATE POLICY escola_select ON escolas FOR SELECT
  USING (id = get_user_escola_id());

CREATE POLICY escola_admin ON escolas FOR ALL
  USING (get_user_role() IN ('admin', 'diretor'))
  WITH CHECK (get_user_role() IN ('admin', 'diretor'));

-- ════════════════════════════════════════════════════════════
-- PROFILES: user vê o seu, admin vê todos da escola
-- ════════════════════════════════════════════════════════════
CREATE POLICY profiles_own ON profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY profiles_staff_select ON profiles FOR SELECT
  USING (is_staff() AND escola_id = get_user_escola_id());

CREATE POLICY profiles_admin_all ON profiles FOR ALL
  USING (get_user_role() = 'admin' AND escola_id = get_user_escola_id())
  WITH CHECK (get_user_role() = 'admin');

-- ════════════════════════════════════════════════════════════
-- SALAS, CLASSES, TURMAS, DISCIPLINAS: staff lê, admin/diretor edita
-- ════════════════════════════════════════════════════════════
CREATE POLICY salas_select ON salas FOR SELECT
  USING (escola_id = get_user_escola_id());
CREATE POLICY salas_admin ON salas FOR ALL
  USING (get_user_role() IN ('admin', 'diretor') AND escola_id = get_user_escola_id())
  WITH CHECK (get_user_role() IN ('admin', 'diretor'));

CREATE POLICY classes_select ON classes FOR SELECT
  USING (escola_id = get_user_escola_id());
CREATE POLICY classes_admin ON classes FOR ALL
  USING (get_user_role() IN ('admin', 'diretor') AND escola_id = get_user_escola_id())
  WITH CHECK (get_user_role() IN ('admin', 'diretor'));

CREATE POLICY turmas_select ON turmas FOR SELECT
  USING (escola_id = get_user_escola_id());
CREATE POLICY turmas_admin ON turmas FOR ALL
  USING (get_user_role() IN ('admin', 'diretor', 'secretaria') AND escola_id = get_user_escola_id())
  WITH CHECK (get_user_role() IN ('admin', 'diretor', 'secretaria'));

CREATE POLICY disciplinas_select ON disciplinas FOR SELECT
  USING (escola_id = get_user_escola_id());
CREATE POLICY disciplinas_admin ON disciplinas FOR ALL
  USING (get_user_role() IN ('admin', 'diretor') AND escola_id = get_user_escola_id())
  WITH CHECK (get_user_role() IN ('admin', 'diretor'));

CREATE POLICY classe_disciplinas_select ON classe_disciplinas FOR SELECT
  USING (TRUE);
CREATE POLICY classe_disciplinas_admin ON classe_disciplinas FOR ALL
  USING (get_user_role() IN ('admin', 'diretor'))
  WITH CHECK (get_user_role() IN ('admin', 'diretor'));

-- ════════════════════════════════════════════════════════════
-- ALUNOS: secretaria+ CRUD, pais/aluno vê o seu
-- ════════════════════════════════════════════════════════════
CREATE POLICY alunos_staff ON alunos FOR SELECT
  USING (is_staff() AND escola_id = get_user_escola_id());

CREATE POLICY alunos_crud ON alunos FOR ALL
  USING (get_user_role() IN ('admin', 'diretor', 'secretaria') AND escola_id = get_user_escola_id())
  WITH CHECK (get_user_role() IN ('admin', 'diretor', 'secretaria'));

CREATE POLICY alunos_pais ON alunos FOR SELECT
  USING (enc_profile_id = auth.uid());

CREATE POLICY alunos_proprio ON alunos FOR SELECT
  USING (profile_id = auth.uid());

-- ════════════════════════════════════════════════════════════
-- MATRÍCULAS: secretaria CRUD, professor/pais/aluno lê
-- ════════════════════════════════════════════════════════════
CREATE POLICY matriculas_staff ON matriculas FOR SELECT
  USING (is_staff() AND escola_id = get_user_escola_id());

CREATE POLICY matriculas_crud ON matriculas FOR ALL
  USING (get_user_role() IN ('admin', 'diretor', 'secretaria') AND escola_id = get_user_escola_id())
  WITH CHECK (get_user_role() IN ('admin', 'diretor', 'secretaria'));

CREATE POLICY matriculas_pais ON matriculas FOR SELECT
  USING (
    aluno_id IN (SELECT id FROM alunos WHERE enc_profile_id = auth.uid())
  );

-- ════════════════════════════════════════════════════════════
-- FATURAS: financeiro/secretaria CRUD, pais lê
-- ════════════════════════════════════════════════════════════
CREATE POLICY faturas_staff ON faturas FOR SELECT
  USING (is_staff() AND escola_id = get_user_escola_id());

CREATE POLICY faturas_crud ON faturas FOR ALL
  USING (get_user_role() IN ('admin', 'diretor', 'secretaria') AND escola_id = get_user_escola_id())
  WITH CHECK (get_user_role() IN ('admin', 'diretor', 'secretaria'));

CREATE POLICY faturas_pais ON faturas FOR SELECT
  USING (
    aluno_id IN (SELECT id FROM alunos WHERE enc_profile_id = auth.uid())
  );

-- ════════════════════════════════════════════════════════════
-- NOTAS: professor das suas turmas edita, staff lê, pais/aluno lê
-- ════════════════════════════════════════════════════════════
CREATE POLICY notas_staff ON notas FOR SELECT
  USING (is_staff() AND escola_id = get_user_escola_id());

CREATE POLICY notas_professor ON notas FOR ALL
  USING (
    get_user_role() = 'professor'
    AND escola_id = get_user_escola_id()
    AND turma_id IN (
      SELECT v.turma_id FROM vinculos v
      JOIN funcionarios f ON f.id = v.funcionario_id
      WHERE f.profile_id = auth.uid()
    )
  )
  WITH CHECK (
    get_user_role() = 'professor'
    AND turma_id IN (
      SELECT v.turma_id FROM vinculos v
      JOIN funcionarios f ON f.id = v.funcionario_id
      WHERE f.profile_id = auth.uid()
    )
  );

CREATE POLICY notas_admin ON notas FOR ALL
  USING (get_user_role() IN ('admin', 'diretor') AND escola_id = get_user_escola_id())
  WITH CHECK (get_user_role() IN ('admin', 'diretor'));

CREATE POLICY notas_pais ON notas FOR SELECT
  USING (
    aluno_id IN (SELECT id FROM alunos WHERE enc_profile_id = auth.uid())
  );

CREATE POLICY notas_aluno ON notas FOR SELECT
  USING (
    aluno_id IN (SELECT id FROM alunos WHERE profile_id = auth.uid())
  );

-- ════════════════════════════════════════════════════════════
-- FREQUÊNCIA: professor edita, staff lê, pais/aluno lê
-- ════════════════════════════════════════════════════════════
CREATE POLICY frequencia_staff ON frequencia FOR SELECT
  USING (is_staff() AND escola_id = get_user_escola_id());

CREATE POLICY frequencia_professor ON frequencia FOR ALL
  USING (
    get_user_role() = 'professor'
    AND escola_id = get_user_escola_id()
    AND turma_id IN (
      SELECT v.turma_id FROM vinculos v
      JOIN funcionarios f ON f.id = v.funcionario_id
      WHERE f.profile_id = auth.uid()
    )
  )
  WITH CHECK (get_user_role() = 'professor');

CREATE POLICY frequencia_admin ON frequencia FOR ALL
  USING (get_user_role() IN ('admin', 'diretor') AND escola_id = get_user_escola_id())
  WITH CHECK (get_user_role() IN ('admin', 'diretor'));

CREATE POLICY frequencia_pais ON frequencia FOR SELECT
  USING (
    aluno_id IN (SELECT id FROM alunos WHERE enc_profile_id = auth.uid())
  );

-- ════════════════════════════════════════════════════════════
-- FUNCIONÁRIOS / RH: rh+ CRUD, staff lê nomes
-- ════════════════════════════════════════════════════════════
CREATE POLICY funcionarios_staff ON funcionarios FOR SELECT
  USING (is_staff() AND escola_id = get_user_escola_id());

CREATE POLICY funcionarios_crud ON funcionarios FOR ALL
  USING (get_user_role() IN ('admin', 'rh') AND escola_id = get_user_escola_id())
  WITH CHECK (get_user_role() IN ('admin', 'rh'));

CREATE POLICY niveis_select ON niveis_salariais FOR SELECT
  USING (escola_id = get_user_escola_id());
CREATE POLICY niveis_crud ON niveis_salariais FOR ALL
  USING (get_user_role() IN ('admin', 'rh') AND escola_id = get_user_escola_id())
  WITH CHECK (get_user_role() IN ('admin', 'rh'));

-- ════════════════════════════════════════════════════════════
-- VÍNCULOS: admin/diretor edita, staff lê
-- ════════════════════════════════════════════════════════════
CREATE POLICY vinculos_select ON vinculos FOR SELECT
  USING (escola_id = get_user_escola_id());
CREATE POLICY vinculos_crud ON vinculos FOR ALL
  USING (get_user_role() IN ('admin', 'diretor') AND escola_id = get_user_escola_id())
  WITH CHECK (get_user_role() IN ('admin', 'diretor'));

-- ════════════════════════════════════════════════════════════
-- DESPESAS: financeiro/admin
-- ════════════════════════════════════════════════════════════
CREATE POLICY despesas_select ON despesas FOR SELECT
  USING (is_staff() AND escola_id = get_user_escola_id());
CREATE POLICY despesas_crud ON despesas FOR ALL
  USING (get_user_role() IN ('admin', 'diretor', 'secretaria') AND escola_id = get_user_escola_id())
  WITH CHECK (get_user_role() IN ('admin', 'diretor', 'secretaria'));

-- ════════════════════════════════════════════════════════════
-- FOLHA PAGAMENTO: rh/admin
-- ════════════════════════════════════════════════════════════
CREATE POLICY folha_select ON folha_pagamento FOR SELECT
  USING (get_user_role() IN ('admin', 'rh', 'diretor') AND escola_id = get_user_escola_id());
CREATE POLICY folha_crud ON folha_pagamento FOR ALL
  USING (get_user_role() IN ('admin', 'rh') AND escola_id = get_user_escola_id())
  WITH CHECK (get_user_role() IN ('admin', 'rh'));

-- ════════════════════════════════════════════════════════════
-- ACTIVIDADES: staff lê
-- ════════════════════════════════════════════════════════════
CREATE POLICY actividades_select ON actividades FOR SELECT
  USING (escola_id = get_user_escola_id());
CREATE POLICY actividades_insert ON actividades FOR INSERT
  WITH CHECK (escola_id = get_user_escola_id());
