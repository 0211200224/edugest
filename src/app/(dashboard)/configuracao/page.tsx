'use client'

import { useState } from 'react'
import { Topbar } from '@/components/layout/topbar'
import { 
  useEscola, useSalas, useTurmas, 
  useDisciplinas, useVinculos, 
  useFuncionarios, useCreateVinculo, 
  useDeleteVinculo 
} from '@/lib/queries/hooks'
import { Plus, Edit2, Trash2, School, DoorOpen, Users, BookOpen, Link as LinkIcon, Save, Loader2, X, CheckCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatCurrency } from '@/lib/utils'

const tabs = [
  { id: 'school',     label: 'Escola',        icon: School },
  { id: 'rooms',      label: 'Salas',         icon: DoorOpen },
  { id: 'classes',    label: 'Turmas',        icon: Users },
  { id: 'subjects',   label: 'Disciplinas',   icon: BookOpen },
  { id: 'links',      label: 'Vínculos',      icon: LinkIcon },
]

const shifts: Record<string, string> = {
  manha: 'Manhã',
  tarde: 'Tarde',
  noite: 'Noite',
}

export default function ConfiguracaoPage() {
  const [tab, setTab] = useState('school')
  const [showModal, setModal] = useState<string | null>(null)
  const [toast, setToast] = useState<{ type: 'success' | 'error', msg: string } | null>(null)

  const { data: escola, isLoading: loadingEscola } = useEscola()
  const { data: salas, isLoading: loadingSalas } = useSalas()
  const { data: turmas, isLoading: loadingTurmas } = useTurmas()
  const { data: disciplinas, isLoading: loadingDisciplinas } = useDisciplinas()
  const { data: vinculos, isLoading: loadingVinculos } = useVinculos()
  const { data: funcionarios } = useFuncionarios({ cargo: 'Professor' })

  const professors = funcionarios?.filter(e => e.activo) || []

  function showToast(msg: string, type: 'success' | 'error' = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const tabStyle = (t: string) => ({
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '10px 18px', borderRadius: '10px', fontSize: '13px',
    fontWeight: 700, cursor: 'pointer', border: 'none', transition: 'all 0.2s',
    background: tab === t ? '#15803d' : 'transparent',
    color: tab === t ? '#fff' : '#6b7280',
  })

  return (
    <>
      <Topbar title="Configuração Académica" />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        {/* Quick Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '24px' }}>
          {[
            { label: 'Salas Físicas', value: salas?.length ?? 0, color: '#14532d', icon: DoorOpen },
            { label: 'Turmas Activas', value: turmas?.length ?? 0, color: '#14532d', icon: Users },
            { label: 'Disciplinas', value: disciplinas?.length ?? 0, color: '#14532d', icon: BookOpen },
            { label: 'Corpo Docente', value: professors.length, color: '#14532d', icon: LinkIcon },
          ].map(m => (
            <motion.div 
              key={m.label} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ background: '#fff', borderRadius: '16px', padding: '20px', border: '1px solid #bbf7d0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <p style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', margin: 0, textTransform: 'uppercase' }}>{m.label}</p>
                <m.icon size={14} color="#15803d" opacity={0.6} />
              </div>
              <p style={{ fontSize: '28px', fontWeight: 800, color: m.color, margin: 0, lineHeight: 1 }}>{m.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Tabs Selection */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', background: '#fff', padding: '4px', borderRadius: '12px', border: '1px solid #bbf7d0', width: 'fit-content' }}>
          {tabs.map(t => (
            <button key={t.id} style={tabStyle(t.id)} onClick={() => setTab(t.id)}>
              <t.icon size={14} /> {t.label}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {toast && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: 20 }}
              style={{ position: 'fixed', top: '80px', right: '24px', background: toast.type === 'success' ? '#15803d' : '#dc2626', color: '#fff', padding: '12px 20px', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', zIndex: 100, display: 'flex', alignItems: 'center', gap: '10px' }}
            >
              {toast.type === 'success' ? <CheckCircle size={18} /> : <X size={18} />}
              <span style={{ fontSize: '13px', fontWeight: 600 }}>{toast.msg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {/* ── SCHOOL TAB ── */}
          {tab === 'school' && (
            <motion.div key="school" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} style={{ background: '#fff', borderRadius: '20px', padding: '32px', border: '1px solid #bbf7d0', maxWidth: '700px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                <div style={{ width: '40px', height: '40px', background: '#f0fdf4', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><School size={20} color="#15803d" /></div>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#14532d', margin: 0 }}>Identidade da Instituição</h3>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                {[
                  { label: 'Nome da Escola', value: escola?.nome, type: 'text' },
                  { label: 'Ano Lectivo Corrente', value: '2026', type: 'text' },
                  { label: 'NIF / Documento', value: escola?.nif || '—', type: 'text' },
                  { label: 'Telefone Principal', value: escola?.telefone, type: 'text' },
                  { label: 'Email Institucional', value: escola?.email, type: 'email' },
                  { label: 'Endereço Completo', value: escola?.endereco, type: 'text', full: true },
                ].map(f => (
                  <div key={f.label} style={{ gridColumn: f.full ? 'span 2' : 'auto' }}>
                    <label style={labelStyle}>{f.label}</label>
                    <input type={f.type} defaultValue={f.value} style={fieldStyle} />
                  </div>
                ))}
              </div>
              <button 
                onClick={() => showToast('Configurações da escola actualizadas')} 
                style={{ marginTop: '24px', padding: '12px 24px', borderRadius: '10px', background: '#15803d', color: '#fff', border: 'none', fontSize: '13px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Save size={16} /> Guardar Alterações
              </button>
            </motion.div>
          )}

          {/* ── ROOMS TAB ── */}
          {tab === 'rooms' && (
            <motion.div key="rooms" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ background: '#fff', borderRadius: '20px', border: '1px solid #bbf7d0', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <p style={{ fontSize: '14px', fontWeight: 700, color: '#14532d', margin: 0 }}>Gestão de Espaços Físicos</p>
                <button onClick={() => setModal('room')} style={addBtnStyle}><Plus size={14} /> Nova Sala</button>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9fafb' }}>
                    {['Nome / Identificação', 'Capacidade', 'Tipo', ''].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {salas?.map((r, i) => (
                    <tr key={r.id} style={{ borderBottom: i < (salas?.length ?? 0) - 1 ? '1px solid #f9fafb' : 'none' }}>
                      <td style={{ padding: '16px 24px', fontSize: '14px', fontWeight: 700, color: '#111827' }}>{r.nome}</td>
                      <td style={{ padding: '16px 24px', fontSize: '13px', color: '#374151', fontWeight: 600 }}>{r.capacidade} alunos</td>
                      <td style={{ padding: '16px 24px' }}>
                        <span style={{ background: '#f0fdf4', color: '#15803d', fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '99px', border: '1px solid #bbf7d0' }}>Sala de Aula</span>
                      </td>
                      <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <button style={actionBtnStyle}><Edit2 size={12} /></button>
                          <button style={{ ...actionBtnStyle, color: '#dc2626', borderColor: '#fecaca' }}><Trash2 size={12} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          )}

          {/* ── CLASSES TAB ── */}
          {tab === 'classes' && (
            <motion.div key="classes" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ background: '#fff', borderRadius: '20px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <p style={{ fontSize: '14px', fontWeight: 700, color: '#14532d', margin: 0 }}>Organização de Turmas</p>
                <button onClick={() => setModal('class')} style={addBtnStyle}><Plus size={14} /> Nova Turma</button>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9fafb' }}>
                    {['Turma', 'Nível', 'Período', 'Sala', 'Ocupação', ''].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {turmas?.map((c, i) => (
                    <tr key={c.id} style={{ borderBottom: i < (turmas?.length ?? 0) - 1 ? '1px solid #f9fafb' : 'none' }}>
                      <td style={{ padding: '16px 24px', fontSize: '14px', fontWeight: 800, color: '#14532d' }}>{c.nome}</td>
                      <td style={{ padding: '16px 24px' }}>
                        <span style={{ background: '#f0fdf4', color: '#14532d', fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '99px', border: '1px solid #bbf7d0' }}>{c.nivel}ª Classe</span>
                      </td>
                      <td style={{ padding: '16px 24px', fontSize: '13px', color: '#374151', fontWeight: 500 }}>{shifts[c.periodo || 'manha']}</td>
                      <td style={{ padding: '16px 24px', fontSize: '13px', color: '#6b7280' }}>Sala {c.sala}</td>
                      <td style={{ padding: '16px 24px', fontSize: '13px', color: '#111827', fontWeight: 700 }}>{c.capacidade} vagas</td>
                      <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                        <button style={actionBtnStyle}><Edit2 size={12} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          )}

          {/* ── LINKS TAB ── */}
          {tab === 'links' && (
            <motion.div key="links" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <NewVinculoForm professors={professors} disciplinas={disciplinas || []} turmas={turmas || []} onSuccess={() => showToast('Vínculo criado com sucesso')} />
              
              <div style={{ background: '#fff', borderRadius: '20px', border: '1px solid #bbf7d0', overflow: 'hidden', marginTop: '24px' }}>
                <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <p style={{ fontSize: '14px', fontWeight: 700, color: '#14532d', margin: 0 }}>Matriz de Atribuição Docente</p>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f9fafb' }}>
                      {['Professor', 'Disciplina', 'Turma', ''].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {vinculos?.map((v, i) => (
                      <tr key={v.id} style={{ borderBottom: i < (vinculos?.length ?? 0) - 1 ? '1px solid #f9fafb' : 'none' }}>
                        <td style={{ padding: '16px 24px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#15803d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 800, color: '#fff' }}>
                              {v.professor?.nome[0]}
                            </div>
                            <span style={{ fontSize: '13px', fontWeight: 600 }}>{v.professor?.nome}</span>
                          </div>
                        </td>
                        <td style={{ padding: '16px 24px', fontSize: '13px', color: '#374151', fontWeight: 500 }}>{v.disciplina?.nome}</td>
                        <td style={{ padding: '16px 24px' }}>
                          <span style={{ background: '#f0fdf4', color: '#14532d', fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '99px', border: '1px solid #bbf7d0' }}>{v.turma?.nome}</span>
                        </td>
                        <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                          <DeleteVinculoBtn id={v.id} onDelete={() => showToast('Vínculo removido', 'error')} />
                        </td>
                      </tr>
                    ))}
                    {!loadingVinculos && vinculos?.length === 0 && (
                      <tr><td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>Nenhum vínculo académico registado.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={modalOverlayStyle}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} style={modalContentStyle}>
              <div style={{ padding: '24px 32px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#14532d', margin: 0 }}>Novo Registo Académico</h2>
                <button onClick={() => setModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
              </div>
              <div style={{ padding: '32px' }}>
                <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>Esta funcionalidade está a ser migrada para o novo sistema de gestão de dados.</p>
                <button onClick={() => setModal(null)} style={{ width: '100%', marginTop: '24px', padding: '12px', borderRadius: '10px', background: '#15803d', color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer' }}>Entendido</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function NewVinculoForm({ professors, disciplinas, turmas, onSuccess }: any) {
  const [formData, setFormData] = useState({ professor_id: '', disciplina_id: '', turma_id: '' })
  const [loading, setLoading] = useState(false)
  const createMutation = useCreateVinculo()

  const handleAdd = async () => {
    if (!formData.professor_id || !formData.disciplina_id || !formData.turma_id) return alert('Seleccione todos os campos')
    setLoading(true)
    try {
      await createMutation.mutateAsync(formData)
      setFormData({ professor_id: '', disciplina_id: '', turma_id: '' })
      onSuccess()
    } catch (err: any) {
      alert(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ background: '#fff', borderRadius: '20px', padding: '24px', border: '1px solid #bbf7d0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
      <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#14532d', margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <LinkIcon size={16} /> Criar Novo Vínculo de Lecionação
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '16px', alignItems: 'end' }}>
        <div>
          <label style={labelStyle}>Professor</label>
          <select value={formData.professor_id} onChange={e => setFormData(d => ({ ...d, professor_id: e.target.value }))} style={fieldStyle}>
            <option value="">Seleccionar Professor...</option>
            {professors.map((p: any) => <option key={p.id} value={p.id}>{p.nome}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Disciplina</label>
          <select value={formData.disciplina_id} onChange={e => setFormData(d => ({ ...d, disciplina_id: e.target.value }))} style={fieldStyle}>
            <option value="">Seleccionar Disciplina...</option>
            {disciplinas.map((s: any) => <option key={s.id} value={s.id}>{s.nome}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Turma</label>
          <select value={formData.turma_id} onChange={e => setFormData(d => ({ ...d, turma_id: e.target.value }))} style={fieldStyle}>
            <option value="">Seleccionar Turma...</option>
            {turmas.map((c: any) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>
        <button 
          disabled={loading}
          onClick={handleAdd} 
          style={{ padding: '12px 24px', borderRadius: '10px', background: '#15803d', color: '#fff', border: 'none', fontSize: '13px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', minWidth: '140px', justifyContent: 'center' }}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <><Plus size={16} /> Adicionar</>}
        </button>
      </div>
    </div>
  )
}

function DeleteVinculoBtn({ id, onDelete }: { id: string, onDelete: () => void }) {
  const [loading, setLoading] = useState(false)
  const deleteMutation = useDeleteVinculo()

  const handleDelete = async () => {
    if (!confirm('Tem a certeza que deseja remover este vínculo?')) return
    setLoading(true)
    try {
      await deleteMutation.mutateAsync(id)
      onDelete()
    } catch (err: any) {
      alert(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button 
      disabled={loading}
      onClick={handleDelete} 
      style={{ ...actionBtnStyle, color: '#dc2626', borderColor: '#fecaca' }}
    >
      {loading ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
    </button>
  )
}

const fieldStyle = { width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e5e7eb', background: '#f9fafb', fontSize: '14px', outline: 'none', boxSizing: 'border-box' as const }
const labelStyle = { display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '8px', textTransform: 'uppercase' as const, letterSpacing: '0.025em' }
const addBtnStyle = { padding: '8px 16px', borderRadius: '8px', background: '#15803d', color: '#fff', border: 'none', fontSize: '12px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' } as const
const actionBtnStyle = { background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#374151', cursor: 'pointer' } as const
const modalOverlayStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px' } as const
const modalContentStyle = { background: '#fff', borderRadius: '24px', width: '100%', maxWidth: '480px', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' } as const
