'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Topbar } from '@/components/layout/topbar'
import { useAlunos, useTurmas, useCreateAluno } from '@/lib/queries/hooks'
import { formatDate } from '@/lib/utils'
import { Search, Eye, Filter, Plus, ChevronRight, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import type { AlunoFormData, Genero } from '@/types'

const statusLabel: Record<string, { label: string; bg: string; color: string }> = {
  'Activa':      { label: 'Activa',      bg: '#dcfce7', color: '#166534' },
  'Transferida': { label: 'Transferida', bg: '#fef9c3', color: '#854d0e' },
  'Cancelada':   { label: 'Cancelada',   bg: '#fee2e2', color: '#991b1b' },
  'Concluída':   { label: 'Concluída',   bg: '#dbeafe', color: '#1e40af' },
}

export default function SecretariaPage() {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [filterTurma, setFilterTurma] = useState('all')
  const [showModal, setShowModal] = useState(false)

  const { data: alunos, isLoading: loadingAlunos } = useAlunos({ 
    search: search.length > 2 ? search : undefined,
    turma_id: filterTurma !== 'all' ? filterTurma : undefined
  })
  const { data: turmas } = useTurmas()

  return (
    <>
      <Topbar title="Secretaria" action={{ label: '+ Nova matrícula', onClick: () => setShowModal(true) }} />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
          {[
            { label: 'Total de alunos', value: alunos?.length ?? 0, color: '#14532d' },
            { label: 'Matrículas Activas', value: alunos?.filter(s => s.activo).length ?? 0, color: '#16a34a' },
            { label: 'Turmas Abertas', value: turmas?.length ?? 0, color: '#14532d' },
            { label: 'Vagas Disponíveis', value: (turmas || []).reduce((acc, t) => acc + t.vagas, 0), color: '#d97706' },
          ].map(m => (
            <motion.div 
              key={m.label} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #bbf7d0' }}
            >
              <p style={{ fontSize: '11px', fontWeight: 500, color: '#6b7280', margin: '0 0 6px' }}>{m.label}</p>
              <p style={{ fontSize: '28px', fontWeight: 800, color: m.color, margin: 0, lineHeight: 1 }}>{m.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Tabela */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
          <div style={{ padding: '16px', borderBottom: '1px solid #f0fdf4', display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search size={14} color="#9ca3af" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Pesquisar por nome ou documento..."
                style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '10px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f9fafb', padding: '2px 8px', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
              <Filter size={14} color="#6b7280" />
              <select 
                value={filterTurma} 
                onChange={e => setFilterTurma(e.target.value)}
                style={{ background: 'none', border: 'none', padding: '8px 4px', fontSize: '13px', outline: 'none', color: '#374151', cursor: 'pointer' }}
              >
                <option value="all">Todas as turmas</option>
                {turmas?.map(t => <option key={t.id} value={t.id}>{t.nome} ({t.classe?.nome})</option>)}
              </select>
            </div>
            <span style={{ fontSize: '12px', color: '#9ca3af', whiteSpace: 'nowrap', minWidth: '80px', textAlign: 'right' }}>
              {loadingAlunos ? '...' : `${alunos?.length ?? 0} alunos`}
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  {['Aluno', 'Documento', 'Turma / Classe', 'Encarregado', 'Matrícula', 'Estado', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout">
                  {loadingAlunos ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={`skel-${i}`} style={{ borderBottom: '1px solid #f9fafb' }}>
                        <td colSpan={7} style={{ padding: '16px' }}>
                          <div style={{ height: '24px', background: '#f3f4f6', borderRadius: '4px', animation: 'pulse 2s infinite' }} />
                        </td>
                      </tr>
                    ))
                  ) : (
                    alunos?.map((s, i) => {
                      const mat = s.matricula_activa
                      const st = statusLabel[mat?.status || 'Activa']
                      const initials = s.nome.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                      
                      return (
                        <motion.tr 
                          key={s.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          layout
                          onClick={() => router.push(`/secretaria/${s.id}`)}
                          style={{ borderBottom: i < (alunos?.length ?? 0) - 1 ? '1px solid #f9fafb' : 'none', cursor: 'pointer' }}
                          whileHover={{ backgroundColor: '#f9fafb' }}
                        >
                          <td style={{ padding: '14px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div style={{ 
                                width: '36px', height: '36px', borderRadius: '10px', 
                                background: '#15803d', display: 'flex', alignItems: 'center', 
                                justifyContent: 'center', fontSize: '12px', fontWeight: 700, 
                                color: '#fff', flexShrink: 0, overflow: 'hidden' 
                              }}>
                                {s.foto_url ? <img src={s.foto_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
                              </div>
                              <span style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>{s.nome}</span>
                            </div>
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: '12px', color: '#6b7280', fontFamily: 'monospace' }}>{s.doc_numero || '—'}</td>
                          <td style={{ padding: '14px 16px' }}>
                            <p style={{ fontSize: '13px', color: '#111827', margin: 0, fontWeight: 500 }}>{mat?.turma?.nome ?? 'Sem Turma'}</p>
                            <p style={{ fontSize: '11px', color: '#9ca3af', margin: 0 }}>{mat?.turma?.classe?.nome}</p>
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <p style={{ fontSize: '12px', color: '#374151', margin: 0, fontWeight: 500 }}>{s.enc_nome || '—'}</p>
                            <p style={{ fontSize: '11px', color: '#9ca3af', margin: 0 }}>{s.enc_telefone}</p>
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: '12px', color: '#6b7280' }}>
                            {mat ? formatDate(mat.data_matricula) : '—'}
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <span style={{ background: st.bg, color: st.color, fontSize: '10px', fontWeight: 700, padding: '4px 10px', borderRadius: '99px' }}>
                              {st.label.toUpperCase()}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                              <ChevronRight size={16} color="#d1d5db" />
                            </div>
                          </td>
                        </motion.tr>
                      )
                    })
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          {!loadingAlunos && alunos?.length === 0 && (
            <div style={{ padding: '60px 40px', textAlign: 'center', color: '#9ca3af' }}>
              <Users size={40} style={{ margin: '0 auto 16px', opacity: 0.2 }} />
              <p style={{ fontSize: '14px', margin: 0 }}>Nenhum aluno encontrado para os filtros selecionados.</p>
            </div>
          )}
        </div>
      </main>

      <AnimatePresence>
        {showModal && <MatriculaModal onClose={() => setShowModal(false)} />}
      </AnimatePresence>
    </>
  )
}

function MatriculaModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const { data: turmas } = useTurmas()
  const createAlunoMutation = useCreateAluno()

  const [formData, setFormData] = useState<AlunoFormData>({
    nome: '',
    data_nascimento: '',
    genero: 'M' as Genero,
    doc_numero: '',
    endereco: '',
    telefone: '',
    email: '',
    enc_nome: '',
    enc_telefone: '',
    enc_email: '',
    enc_parentesco: 'Pai',
    turma_id: '',
  })

  const handleChange = (field: keyof AlunoFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleConfirm = async () => {
    if (!formData.turma_id) return alert('Selecione uma turma')
    setLoading(true)
    try {
      await createAlunoMutation.mutateAsync(formData)
      setDone(true)
    } catch (err: any) {
      alert('Erro ao matricular: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px' }}
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        style={{ background: '#fff', borderRadius: '24px', width: '100%', maxWidth: '560px', padding: '40px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}
      >
        {done ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              style={{ width: '72px', height: '72px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', color: '#16a34a' }}
            >
              <Plus size={40} style={{ transform: 'rotate(45deg)' }} />
            </motion.div>
            <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#14532d', margin: '0 0 12px' }}>Matrícula Confirmada!</h2>
            <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 32px', lineHeight: 1.5 }}>
              O aluno <strong>{formData.nome}</strong> foi registado com sucesso. <br />
              As faturas de matrícula e mensalidades foram geradas.
            </p>
            <button onClick={onClose} style={{ width: '100%', padding: '14px', background: '#15803d', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
              Voltar à Secretaria
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#14532d', margin: 0 }}>Nova Matrícula</h2>
                <p style={{ fontSize: '12px', color: '#6b7280', margin: '4px 0 0' }}>Siga os passos para registar o novo aluno</p>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {[1, 2, 3].map(n => (
                  <div key={n} style={{ width: '32px', height: '4px', borderRadius: '2px', background: step >= n ? '#15803d' : '#f3f4f6', transition: 'background 0.3s' }} />
                ))}
              </div>
            </div>

            <div style={{ minHeight: '340px' }}>
              {step === 1 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#14532d', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '24px', height: '24px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: '#16a34a' }}>1</span>
                    Dados do Aluno
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Nome Completo</label>
                      <input value={formData.nome} onChange={e => handleChange('nome', e.target.value)} placeholder="Nome completo do aluno" style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Data de Nascimento</label>
                      <input type="date" value={formData.data_nascimento} onChange={e => handleChange('data_nascimento', e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Género</label>
                      <select value={formData.genero} onChange={e => handleChange('genero', e.target.value)} style={inputStyle}>
                        <option value="M">Masculino</option>
                        <option value="F">Feminino</option>
                      </select>
                    </div>
                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>BI / Documento de Identificação</label>
                      <input value={formData.doc_numero} onChange={e => handleChange('doc_numero', e.target.value)} placeholder="Número do documento" style={inputStyle} />
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#14532d', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '24px', height: '24px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: '#16a34a' }}>2</span>
                    Turma e Nível
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {turmas?.map(t => {
                      const selected = formData.turma_id === t.id
                      return (
                        <div 
                          key={t.id} 
                          onClick={() => handleChange('turma_id', t.id)}
                          style={{ 
                            padding: '16px', borderRadius: '12px', border: `2px solid ${selected ? '#15803d' : '#f3f4f6'}`, 
                            background: selected ? '#f0fdf4' : '#fff', cursor: 'pointer', transition: 'all 0.2s' 
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <p style={{ fontSize: '14px', fontWeight: 700, color: selected ? '#15803d' : '#111827', margin: 0 }}>{t.nome}</p>
                              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>{t.classe?.nome} • {t.turno}</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <p style={{ fontSize: '11px', color: '#16a34a', fontWeight: 600, margin: 0 }}>Vagas: {t.vagas}</p>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#14532d', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '24px', height: '24px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: '#16a34a' }}>3</span>
                    Encarregado de Educação
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Nome do Responsável</label>
                      <input value={formData.enc_nome} onChange={e => handleChange('enc_nome', e.target.value)} placeholder="Nome completo" style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Telefone</label>
                      <input value={formData.enc_telefone} onChange={e => handleChange('enc_telefone', e.target.value)} placeholder="+258..." style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Parentesco</label>
                      <select value={formData.enc_parentesco} onChange={e => handleChange('enc_parentesco', e.target.value)} style={inputStyle}>
                        <option value="Pai">Pai</option>
                        <option value="Mãe">Mãe</option>
                        <option value="Tutor">Tutor</option>
                        <option value="Outro">Outro</option>
                      </select>
                    </div>
                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Email do Encarregado</label>
                      <input type="email" value={formData.enc_email} onChange={e => handleChange('enc_email', e.target.value)} placeholder="exemplo@email.com" style={inputStyle} />
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '40px', gap: '12px' }}>
              <button 
                onClick={() => step === 1 ? onClose() : setStep(s => s - 1)}
                style={{ flex: 1, padding: '14px', borderRadius: '12px', border: '1px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}
              >
                {step === 1 ? 'Cancelar' : 'Anterior'}
              </button>
              <button 
                disabled={loading}
                onClick={() => step < 3 ? setStep(s => s + 1) : handleConfirm()}
                style={{ 
                  flex: 2, padding: '14px', borderRadius: '12px', background: '#15803d', color: '#fff', 
                  border: 'none', fontSize: '14px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                }}
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : (step < 3 ? 'Continuar' : 'Confirmar Matrícula')}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  )
}

const inputStyle = {
  width: '100%',
  padding: '12px',
  borderRadius: '10px',
  border: '1px solid #e5e7eb',
  background: '#f9fafb',
  fontSize: '14px',
  outline: 'none',
  boxSizing: 'border-box' as const,
  transition: 'border-color 0.2s',
}

