-- ============================================================
-- EduGest v2.0 — Database Functions
-- Auto-cálculo notas MZ, geração faturas, folha salarial
-- ============================================================

-- ════════════════════════════════════════════════════════════
-- 1. AUTO-CALCULAR MAC e NT quando notas são inseridas/atualizadas
-- MAC = média(AC1, AC2, AC3)
-- NT  = (MAC + AS + AS) / 3
-- ════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION calcular_notas_trimestre()
RETURNS TRIGGER AS $$
DECLARE
  v_mac DECIMAL(4,1);
  v_nt  DECIMAL(4,1);
  v_count INTEGER;
  v_sum DECIMAL;
BEGIN
  -- Calcular MAC = média das ACs não-nulas
  v_count := 0;
  v_sum := 0;

  IF NEW.ac1 IS NOT NULL THEN v_count := v_count + 1; v_sum := v_sum + NEW.ac1; END IF;
  IF NEW.ac2 IS NOT NULL THEN v_count := v_count + 1; v_sum := v_sum + NEW.ac2; END IF;
  IF NEW.ac3 IS NOT NULL THEN v_count := v_count + 1; v_sum := v_sum + NEW.ac3; END IF;

  IF v_count > 0 THEN
    v_mac := ROUND(v_sum / v_count, 1);
  ELSE
    v_mac := NULL;
  END IF;

  NEW.mac := v_mac;

  -- Calcular NT = (MAC + AS + AS) / 3
  IF v_mac IS NOT NULL AND NEW.as_nota IS NOT NULL THEN
    v_nt := ROUND((v_mac + NEW.as_nota + NEW.as_nota) / 3, 1);
  ELSE
    v_nt := NULL;
  END IF;

  NEW.nt := v_nt;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_notas_calcular
  BEFORE INSERT OR UPDATE ON notas
  FOR EACH ROW
  EXECUTE FUNCTION calcular_notas_trimestre();

-- ════════════════════════════════════════════════════════════
-- 2. CALCULAR NF (Nota Final do ano) para um aluno/disciplina
-- NF = média(NT do 1T, NT do 2T, NT do 3T)
-- Situação: >= 10 Aprovado, 8-9.9 Exame, < 8 Reprovado
-- ════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION calcular_nota_final(
  p_aluno_id UUID,
  p_disciplina_id UUID,
  p_ano_lectivo TEXT DEFAULT '2026'
)
RETURNS TABLE(
  nota_final DECIMAL(4,1),
  situacao TEXT,
  nt1 DECIMAL(4,1),
  nt2 DECIMAL(4,1),
  nt3 DECIMAL(4,1)
) AS $$
DECLARE
  v_nt1 DECIMAL(4,1);
  v_nt2 DECIMAL(4,1);
  v_nt3 DECIMAL(4,1);
  v_nf  DECIMAL(4,1);
  v_sit TEXT;
  v_count INTEGER;
  v_sum DECIMAL;
BEGIN
  SELECT n.nt INTO v_nt1 FROM notas n
    WHERE n.aluno_id = p_aluno_id AND n.disciplina_id = p_disciplina_id
    AND n.trimestre = '1T' AND n.ano_lectivo = p_ano_lectivo;

  SELECT n.nt INTO v_nt2 FROM notas n
    WHERE n.aluno_id = p_aluno_id AND n.disciplina_id = p_disciplina_id
    AND n.trimestre = '2T' AND n.ano_lectivo = p_ano_lectivo;

  SELECT n.nt INTO v_nt3 FROM notas n
    WHERE n.aluno_id = p_aluno_id AND n.disciplina_id = p_disciplina_id
    AND n.trimestre = '3T' AND n.ano_lectivo = p_ano_lectivo;

  v_count := 0;
  v_sum := 0;
  IF v_nt1 IS NOT NULL THEN v_count := v_count + 1; v_sum := v_sum + v_nt1; END IF;
  IF v_nt2 IS NOT NULL THEN v_count := v_count + 1; v_sum := v_sum + v_nt2; END IF;
  IF v_nt3 IS NOT NULL THEN v_count := v_count + 1; v_sum := v_sum + v_nt3; END IF;

  IF v_count > 0 THEN
    v_nf := ROUND(v_sum / v_count, 1);
  ELSE
    v_nf := NULL;
  END IF;

  -- Determinar situação
  IF v_nf IS NULL THEN
    v_sit := NULL;
  ELSIF v_nf >= 10 THEN
    v_sit := 'Aprovado';
  ELSIF v_nf >= 8 THEN
    v_sit := 'Exame';
  ELSE
    v_sit := 'Reprovado';
  END IF;

  -- Atualizar NF na row do 3T (ou criar se não existir)
  UPDATE notas SET nf = v_nf
    WHERE aluno_id = p_aluno_id AND disciplina_id = p_disciplina_id
    AND trimestre = '3T' AND ano_lectivo = p_ano_lectivo;

  RETURN QUERY SELECT v_nf, v_sit, v_nt1, v_nt2, v_nt3;
END;
$$ LANGUAGE plpgsql;

-- ════════════════════════════════════════════════════════════
-- 3. GERAR FATURAS AUTOMÁTICAS ao registar matrícula
-- Matrícula: 1.000 MT
-- Mensais (10 meses Fev-Nov): 400 MT cada
-- Total: 1.000 + (10 × 400) = 5.000 MT
-- ════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION gerar_faturas_matricula()
RETURNS TRIGGER AS $$
DECLARE
  v_meses TEXT[] := ARRAY['Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
                          'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro'];
  v_mes TEXT;
  v_mes_num INTEGER;
  v_idx INTEGER;
BEGIN
  -- 1. Fatura de matrícula (1.000 MT)
  INSERT INTO faturas (aluno_id, matricula_id, tipo, descricao, valor,
                       data_vencimento, escola_id)
  VALUES (
    NEW.aluno_id,
    NEW.id,
    'Matrícula',
    'Taxa de matrícula ' || NEW.ano_lectivo,
    1000.00,
    NEW.data_matricula,
    NEW.escola_id
  );

  -- 2. Mensalidades (400 MT × 10 meses)
  v_idx := 0;
  FOREACH v_mes IN ARRAY v_meses LOOP
    v_idx := v_idx + 1;
    v_mes_num := v_idx + 1;  -- Fevereiro=2, Março=3, etc.

    INSERT INTO faturas (aluno_id, matricula_id, tipo, descricao, valor,
                         data_vencimento, escola_id)
    VALUES (
      NEW.aluno_id,
      NEW.id,
      'Mensal',
      'Mensalidade ' || v_mes || ' ' || NEW.ano_lectivo,
      400.00,
      MAKE_DATE(CAST(NEW.ano_lectivo AS INTEGER), v_mes_num, 10),
      NEW.escola_id
    );
  END LOOP;

  -- 3. Registar actividade
  INSERT INTO actividades (tipo, descricao, entidade_tipo, entidade_id, escola_id)
  VALUES (
    'matricula',
    'Matrícula registada + 11 faturas geradas para ' || (
      SELECT nome FROM alunos WHERE id = NEW.aluno_id
    ),
    'matricula',
    NEW.id,
    NEW.escola_id
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_matricula_faturas
  AFTER INSERT ON matriculas
  FOR EACH ROW
  EXECUTE FUNCTION gerar_faturas_matricula();

-- ════════════════════════════════════════════════════════════
-- 4. MARCAR FATURAS EM ATRASO (executar diariamente via cron ou manual)
-- ════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION marcar_faturas_atraso()
RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER;
BEGIN
  UPDATE faturas
  SET status = 'Em Atraso', updated_at = NOW()
  WHERE status = 'Pendente'
    AND data_vencimento < CURRENT_DATE;

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$ LANGUAGE plpgsql;

-- ════════════════════════════════════════════════════════════
-- 5. PROCESSAR FOLHA SALARIAL para um mês
-- Bruto - INSS(7%) + Gratificações - Descontos = Líquido
-- 13º mês automático em Dezembro
-- ════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION processar_folha_salarial(
  p_mes TEXT,           -- '2026-03'
  p_escola_id UUID
)
RETURNS TABLE(
  total_bruto DECIMAL,
  total_inss DECIMAL,
  total_liquido DECIMAL,
  num_funcionarios INTEGER
) AS $$
DECLARE
  v_func RECORD;
  v_inss DECIMAL;
  v_decimo DECIMAL;
  v_liquido DECIMAL;
  v_total_bruto DECIMAL := 0;
  v_total_inss DECIMAL := 0;
  v_total_liquido DECIMAL := 0;
  v_count INTEGER := 0;
  v_is_december BOOLEAN;
BEGIN
  v_is_december := SUBSTRING(p_mes FROM 6 FOR 2) = '12';

  FOR v_func IN
    SELECT f.id, f.salario_base
    FROM funcionarios f
    WHERE f.escola_id = p_escola_id AND f.activo = TRUE
  LOOP
    v_inss := ROUND(v_func.salario_base * 0.07, 2);
    v_decimo := CASE WHEN v_is_december THEN v_func.salario_base ELSE 0 END;
    v_liquido := v_func.salario_base - v_inss + v_decimo;

    INSERT INTO folha_pagamento (
      funcionario_id, mes, salario_bruto, inss,
      gratificacoes, decimo_terceiro, salario_liquido,
      processada, data_processamento, escola_id
    ) VALUES (
      v_func.id, p_mes, v_func.salario_base, v_inss,
      0, v_decimo, v_liquido,
      TRUE, NOW(), p_escola_id
    )
    ON CONFLICT (funcionario_id, mes)
    DO UPDATE SET
      salario_bruto = EXCLUDED.salario_bruto,
      inss = EXCLUDED.inss,
      decimo_terceiro = EXCLUDED.decimo_terceiro,
      salario_liquido = EXCLUDED.salario_liquido,
      processada = TRUE,
      data_processamento = NOW();

    v_total_bruto := v_total_bruto + v_func.salario_base;
    v_total_inss := v_total_inss + v_inss;
    v_total_liquido := v_total_liquido + v_liquido;
    v_count := v_count + 1;
  END LOOP;

  -- Log actividade
  INSERT INTO actividades (tipo, descricao, escola_id)
  VALUES ('config', 'Folha salarial processada — ' || p_mes || ' (' || v_count || ' funcionários)', p_escola_id);

  RETURN QUERY SELECT v_total_bruto, v_total_inss, v_total_liquido, v_count;
END;
$$ LANGUAGE plpgsql;

-- ════════════════════════════════════════════════════════════
-- 6. GERAR NÚMERO DE MATRÍCULA SEQUENCIAL
-- Formato: ESC-2026-0001
-- ════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION gerar_numero_matricula()
RETURNS TRIGGER AS $$
DECLARE
  v_seq INTEGER;
BEGIN
  SELECT COALESCE(MAX(
    CAST(SUBSTRING(numero_matricula FROM '[0-9]+$') AS INTEGER)
  ), 0) + 1 INTO v_seq
  FROM matriculas
  WHERE ano_lectivo = NEW.ano_lectivo AND escola_id = NEW.escola_id;

  NEW.numero_matricula := 'MAT-' || NEW.ano_lectivo || '-' || LPAD(v_seq::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_numero_matricula
  BEFORE INSERT ON matriculas
  FOR EACH ROW
  EXECUTE FUNCTION gerar_numero_matricula();

-- ════════════════════════════════════════════════════════════
-- 7. DASHBOARD METRICS (função agregadora)
-- ════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION get_dashboard_metrics(p_escola_id UUID)
RETURNS JSON AS $$
DECLARE
  v_result JSON;
BEGIN
  SELECT json_build_object(
    'total_alunos', (
      SELECT COUNT(*) FROM alunos WHERE escola_id = p_escola_id AND activo = TRUE
    ),
    'total_turmas', (
      SELECT COUNT(*) FROM turmas WHERE escola_id = p_escola_id AND ano_lectivo = (
        SELECT ano_lectivo FROM escolas WHERE id = p_escola_id
      )
    ),
    'total_funcionarios', (
      SELECT COUNT(*) FROM funcionarios WHERE escola_id = p_escola_id AND activo = TRUE
    ),
    'matriculas_activas', (
      SELECT COUNT(*) FROM matriculas WHERE escola_id = p_escola_id AND status = 'Activa'
    ),
    'faturas_pendentes', (
      SELECT COUNT(*) FROM faturas WHERE escola_id = p_escola_id AND status IN ('Pendente', 'Em Atraso')
    ),
    'valor_pendente', (
      SELECT COALESCE(SUM(valor), 0) FROM faturas WHERE escola_id = p_escola_id AND status IN ('Pendente', 'Em Atraso')
    ),
    'faturas_atraso', (
      SELECT COUNT(*) FROM faturas WHERE escola_id = p_escola_id AND status = 'Em Atraso'
    ),
    'valor_atraso', (
      SELECT COALESCE(SUM(valor), 0) FROM faturas WHERE escola_id = p_escola_id AND status = 'Em Atraso'
    ),
    'receita_mes', (
      SELECT COALESCE(SUM(valor), 0) FROM faturas
      WHERE escola_id = p_escola_id AND status = 'Pago'
      AND data_pagamento >= DATE_TRUNC('month', CURRENT_DATE)
    ),
    'despesas_mes', (
      SELECT COALESCE(SUM(valor), 0) FROM despesas
      WHERE escola_id = p_escola_id
      AND data >= DATE_TRUNC('month', CURRENT_DATE)
    )
  ) INTO v_result;

  RETURN v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ════════════════════════════════════════════════════════════
-- 8. PROFILE AUTO-CREATE on auth.users insert
-- ════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, nome, email, role, escola_id)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nome', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'aluno'),
    (NEW.raw_user_meta_data->>'escola_id')::UUID
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();
