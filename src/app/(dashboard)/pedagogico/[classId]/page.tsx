'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Topbar } from '@/components/layout/topbar'
import { useTurmas, useAlunosByTurma, useDisciplinas, useFrequenciaSummary } from '@/lib/queries/hooks'
import { ArrowLeft, AlertTriangle, BookOpen, Users, GraduationCap, ClipboardList, Loader2, User } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function TurmaPage({ params }: { params: { classId: string } }) {
  const router = useRouter()
  const [tab, setTab] = useState<'students' | 'attendance'>('students')
  const [selectedSubject, setSubject] = useState('')

  const { data: turmas, isLoading: loadingTurmas } = useTurmas()
  const turma = turmas?.find(c => c.id === params.classId)
  
  const { data: alunos, isLoading: loadingAlunos } = useAlunosByTurma(params.classId)
  const { data: disciplinas, isLoading: loadingDisciplinas } = useDisciplinas(turma?.classe_id)
  const { data: frequencias, isLoading: loadingFreq } = useFrequenciaSummary({ turma_id: params.classId, disciplina_id: selectedSubject || undefined })

  if (!selectedSubject && disciplinas && disciplinas.length > 0) {
    setSubject(disciplinas[0].id)
  }

  const tabStyle = (t: string) => ({
    padding: '10px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 600,
    cursor: 'pointer', border: 'none', transition: 'all 0.2s',
    background: tab === t ? '#15803d' : 'transparent',
    color: tab === t ? '#fff' : '#6b7280',
  })

  return (
    <>
      <Topbar title={turma?.nome || 'Detalhes da Turma'} />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        <motion.button 
          whileHover={{ x: -4 }}
          onClick={() => router.back()} 
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600, marginBottom: '24px' }}
        >
          <ArrowLeft size={16} /> Voltar para Turmas
        </motion.button>

        {/* Info Header */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ background: '#fff', borderRadius: '20px', padding: '24px', border: '1px solid #bbf7d0', marginBottom: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '24px' }}>
            {[
              { label: 'Turma', value: turma?.nome, icon: BookOpen },
              { label: 'Diretor de Turma', value: turma?.professor_id ? 'Professor Atribuído' : 'Não definido', icon: User },
              { label: 'Turno', value: turma?.periodo === 'manha' ? 'Manhã' : 'Tarde', icon: ClipboardList },
              { label: 'Ocupação', value: `${alunos?.length || 0} / ${turma?.capacidade || 40}`, icon: Users },
              { label: 'Disciplinas', value: disciplinas?.length || 0, icon: GraduationCap },
            ].map(f => (
              <div key={f.label}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <f.icon size={14} color="#15803d" />
                  <span style={{ fontSize: '11px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{f.label}</span>
                </div>
                <p style={{ fontSize: '15px', fontWeight: 800, color: '#14532d', margin: 0 }}>{f.value}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', background: '#fff', padding: '4px', borderRadius: '12px', border: '1px solid #bbf7d0', width: 'fit-content' }}>
          <button style={tabStyle('students')}   onClick={() => setTab('students')}>Lista de Alunos</button>
          <button style={tabStyle('attendance')} onClick={() => setTab('attendance')}>Assiduidade & Notas</button>
        </div>

        {/* Tab Lista de Alunos */}
        {tab === 'students' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ background: '#fff', borderRadius: '20px', border: '1px solid #bbf7d0', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
          >
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  {['Aluno', 'Código / BI', 'Sexo', 'Estado', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '14px 20px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loadingAlunos ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={`skel-a-${i}`}><td colSpan={5} style={{ padding: '20px' }}><div style={{ height: '20px', background: '#f3f4f6', borderRadius: '4px', animation: 'pulse 2s infinite' }} /></td></tr>
                  ))
                ) : (
                  alunos?.map((s, i) => (
                    <motion.tr 
                      key={s.id}
                      whileHover={{ backgroundColor: '#f9fafb' }}
                      style={{ borderBottom: i < (alunos?.length || 0) - 1 ? '1px solid #f9fafb' : 'none', cursor: 'pointer' }}
                      onClick={() => router.push(`/secretaria/${s.id}`)}
                    >
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#15803d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, color: '#fff' }}>
                            {s.nome[0]}
                          </div>
                          <span style={{ fontSize: '14px', fontWeight: 600, color: '#111827' }}>{s.nome}</span>
                        </div>
                      </td>
                      <td style={{ padding: '16px 20px', fontSize: '13px', color: '#6b7280', fontFamily: 'monospace' }}>{s.doc_numero}</td>
                      <td style={{ padding: '16px 20px', fontSize: '13px', color: '#374151', fontWeight: 500 }}>{s.genero === 'M' ? 'Masculino' : 'Feminino'}</td>
                      <td style={{ padding: '16px 20px' }}>
                        <span style={{ background: s.activo ? '#dcfce7' : '#f3f4f6', color: s.activo ? '#166634' : '#6b7280', fontSize: '10px', fontWeight: 800, padding: '4px 10px', borderRadius: '99px', textTransform: 'uppercase' }}>
                          {s.activo ? 'Regular' : 'Inactivo'}
                        </span>
                      </td>
                      <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                        <span style={{ fontSize: '13px', color: '#16a34a', fontWeight: 700 }}>Ver Perfil →</span>
                      </td>
                    </motion.tr>
                  ))
                )}
                {!loadingAlunos && alunos?.length === 0 && (
                  <tr><td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>Nenhum aluno matriculado nesta turma.</td></tr>
                )}
              </tbody>
            </table>
          </motion.div>
        )}

        {/* Tab Assiduidade & Notas */}
        {tab === 'attendance' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Subject Selector */}
            <div style={{ background: '#fff', borderRadius: '16px', padding: '20px', border: '1px solid #bbf7d0', marginBottom: '20px', display: 'flex', gap: '16px', alignItems: 'center', overflowX: 'auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                <BookOpen size={18} color="#15803d" />
                <span style={{ fontSize: '14px', fontWeight: 700, color: '#14532d' }}>Disciplina:</span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {disciplinas?.map(sub => (
                  <button
                    key={sub.id}
                    onClick={() => setSubject(sub.id)}
                    style={{
                      padding: '8px 16px', borderRadius: '10px', fontSize: '13px',
                      fontWeight: selectedSubject === sub.id ? 700 : 500,
                      cursor: 'pointer', border: 'none', transition: 'all 0.2s',
                      background: selectedSubject === sub.id ? '#15803d' : '#f0fdf4',
                      color: selectedSubject === sub.id ? '#fff' : '#15803d',
                      border: selectedSubject === sub.id ? '1px solid #15803d' : '1px solid #bbf7d0',
                    }}
                  >
                    {sub.nome}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ background: '#fff', borderRadius: '20px', border: '1px solid #bbf7d0', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
              <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0fdf4', background: '#f9fafb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <p style={{ fontSize: '13px', color: '#6b7280', margin: 0, fontWeight: 600 }}>
                  Controlo Académico: <strong style={{ color: '#14532d' }}>{disciplinas?.find(s => s.id === selectedSubject)?.nome}</strong>
                </p>
                <button style={{ padding: '8px 16px', borderRadius: '8px', background: '#15803d', color: '#fff', border: 'none', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
                  Lançar Notas
                </button>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9fafb' }}>
                    {['Aluno', 'Aulas Dadas', 'Presenças', 'Faltas', 'Média Parcial', 'Estado'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '14px 20px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {alunos?.map((s, i) => {
                    const freq = frequencias?.find(f => f.aluno_id === s.id)
                    const totalAulas = freq?.total_aulas || 0
                    const presencas = freq?.presencas || 0
                    const pct = freq?.percentagem ?? 100

                    return (
                      <tr key={s.id} style={{ borderBottom: i < (alunos?.length || 0) - 1 ? '1px solid #f9fafb' : 'none' }}>
                        <td style={{ padding: '16px 20px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f0fdf4', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#15803d' }}>
                              {s.nome[0]}
                            </div>
                            <span style={{ fontSize: '13px', fontWeight: 600 }}>{s.nome}</span>
                          </div>
                        </td>
                        <td style={{ padding: '16px 20px', fontSize: '13px', color: '#6b7280' }}>{totalAulas}</td>
                        <td style={{ padding: '16px 20px', fontSize: '13px', color: '#16a34a', fontWeight: 700 }}>{presencas}</td>
                        <td style={{ padding: '16px 20px', fontSize: '13px', color: '#dc2626', fontWeight: 700 }}>{totalAulas - presencas}</td>
                        <td style={{ padding: '16px 20px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '80px', height: '6px', background: '#f3f4f6', borderRadius: '99px', overflow: 'hidden' }}>
                              <div style={{ height: '100%', background: pct < 75 ? '#ef4444' : '#16a34a', width: `${pct}%` }} />
                            </div>
                            <span style={{ fontSize: '12px', fontWeight: 800, color: pct < 75 ? '#dc2626' : '#16a34a' }}>{pct.toFixed(0)}%</span>
                          </div>
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          {pct < 75 ? (
                            <span style={{ background: '#fee2e2', color: '#991b1b', fontSize: '10px', fontWeight: 800, padding: '4px 10px', borderRadius: '99px' }}>EM RISCO</span>
                          ) : (
                            <span style={{ background: '#dcfce7', color: '#166534', fontSize: '10px', fontWeight: 800, padding: '4px 10px', borderRadius: '99px' }}>REGULAR</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </main>
    </>
  )
}