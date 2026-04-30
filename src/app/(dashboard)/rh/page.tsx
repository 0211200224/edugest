'use client'

import { useState } from 'react'
import { Topbar } from '@/components/layout/topbar'
import { 
  useFuncionarios, useNiveisSalariais, 
  useFolhasPagamento, useProcessarFolha, 
  useCreateFuncionario 
} from '@/lib/queries/hooks'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Search, Plus, Eye, UserCheck, UserX, Briefcase, TrendingUp, Users, DollarSign, Loader2, CheckCircle, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import type { FuncionarioFormData } from '@/types'

export default function RHPage() {
  const [tab, setTab] = useState<'employees' | 'salary' | 'payroll'>('employees')
  const [search, setSearch] = useState('')
  const [filterCargo, setCargo] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [showPayroll, setShowPayroll] = useState(false)

  const { data: funcionarios, isLoading: loadingFuncs } = useFuncionarios()
  const { data: niveis, isLoading: loadingNiveis } = useNiveisSalariais()
  const { data: folhas, isLoading: loadingFolhas } = useFolhasPagamento()

  const cargos = Array.from(new Set(funcionarios?.map(e => e.cargo))).sort()

  const filtered = funcionarios?.filter(e => {
    const matchSearch = e.nome.toLowerCase().includes(search.toLowerCase())
    const matchCargo = filterCargo === 'all' || e.cargo === filterCargo
    return matchSearch && matchCargo
  })

  const totalFolha = funcionarios?.filter(e => e.activo).reduce((s, e) => s + (e.nivel_salarial?.salario_base || 0), 0) || 0

  const tabStyle = (t: string) => ({
    padding: '10px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 600,
    cursor: 'pointer', border: 'none', transition: 'all 0.2s',
    background: tab === t ? '#15803d' : 'transparent',
    color: tab === t ? '#fff' : '#6b7280',
  })

  return (
    <>
      <Topbar title="Recursos Humanos" action={{ label: '+ Novo funcionário', onClick: () => setShowModal(true) }} />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
          {[
            { label: 'Total Funcionários', value: funcionarios?.length ?? 0, color: '#14532d', icon: Users },
            { label: 'Colaboradores Activos', value: funcionarios?.filter(e => e.activo).length ?? 0, color: '#16a34a', icon: UserCheck },
            { label: 'Cargos Diferentes', value: cargos.length, color: '#d97706', icon: Briefcase },
            { label: 'Folha Salarial Base', value: formatCurrency(totalFolha), color: '#14532d', icon: DollarSign },
          ].map(m => (
            <motion.div 
              key={m.label} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #bbf7d0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <p style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', margin: 0 }}>{m.label}</p>
                <m.icon size={14} color={m.color} opacity={0.6} />
              </div>
              <p style={{ fontSize: m.label === 'Folha Salarial Base' ? '18px' : '26px', fontWeight: 800, color: m.color, margin: 0, lineHeight: 1 }}>{m.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', background: '#fff', padding: '4px', borderRadius: '12px', border: '1px solid #bbf7d0', width: 'fit-content' }}>
          <button style={tabStyle('employees')} onClick={() => setTab('employees')}>Funcionários</button>
          <button style={tabStyle('salary')}    onClick={() => setTab('salary')}>Níveis Salariais</button>
          <button style={tabStyle('payroll')}   onClick={() => setTab('payroll')}>Histórico de Folhas</button>
        </div>

        {/* Tab Funcionarios */}
        {tab === 'employees' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ background: '#fff', borderRadius: '16px', border: '1px solid #bbf7d0', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
          >
            <div style={{ padding: '16px', borderBottom: '1px solid #f0fdf4', display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <Search size={14} color="#9ca3af" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input 
                  value={search} 
                  onChange={e => setSearch(e.target.value)} 
                  placeholder="Pesquisar por nome ou cargo..."
                  style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '10px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }} 
                />
              </div>
              <select 
                value={filterCargo} 
                onChange={e => setCargo(e.target.value)}
                style={{ padding: '10px 14px', borderRadius: '10px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', color: '#374151', cursor: 'pointer' }}
              >
                <option value="all">Todos os cargos</option>
                {cargos.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9fafb' }}>
                    {['Funcionário', 'Função', 'Nível Salarial', 'Salário Base', 'Admissão', 'Estado', ''].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence mode="popLayout">
                    {loadingFuncs ? (
                      [...Array(5)].map((_, i) => (
                        <tr key={`skel-f-${i}`} style={{ borderBottom: '1px solid #f9fafb' }}>
                          <td colSpan={7} style={{ padding: '16px' }}><div style={{ height: '24px', background: '#f3f4f6', borderRadius: '4px', animation: 'pulse 2s infinite' }} /></td>
                        </tr>
                      ))
                    ) : (
                      filtered?.map((e, i) => (
                        <motion.tr 
                          key={e.id} 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          whileHover={{ backgroundColor: '#f9fafb' }}
                          style={{ borderBottom: i < (filtered?.length ?? 0) - 1 ? '1px solid #f9fafb' : 'none' }}
                        >
                          <td style={{ padding: '14px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#15803d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, color: '#fff' }}>
                                {e.nome[0]}
                              </div>
                              <span style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>{e.nome}</span>
                            </div>
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: '12px', color: '#374151', fontWeight: 500 }}>{e.cargo}</td>
                          <td style={{ padding: '14px 16px' }}>
                            <span style={{ background: '#f0fdf4', color: '#14532d', fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '99px', border: '1px solid #bbf7d0' }}>
                              {e.nivel_salarial?.nome}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: '13px', fontWeight: 700, color: '#14532d' }}>{formatCurrency(e.nivel_salarial?.salario_base || 0)}</td>
                          <td style={{ padding: '14px 16px', fontSize: '12px', color: '#6b7280' }}>{formatDate(e.data_admissao)}</td>
                          <td style={{ padding: '14px 16px' }}>
                            <span style={{ background: e.activo ? '#dcfce7' : '#f3f4f6', color: e.activo ? '#166534' : '#6b7280', fontSize: '10px', fontWeight: 700, padding: '4px 10px', borderRadius: '99px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              {e.activo ? <UserCheck size={12} /> : <UserX size={12} />} {e.activo ? 'ACTIVO' : 'INACTIVO'}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a' }}>
                              <Eye size={16} />
                            </button>
                          </td>
                        </motion.tr>
                      ))
                    )}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Tab Niveis salariais */}
        {tab === 'salary' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ background: '#fff', borderRadius: '16px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#14532d', margin: 0 }}>Tabela Salarial Configurável</p>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  {['Nível', 'Cargo Sugerido', 'Salário Mensal', 'Funcionários', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {niveis?.map((sl, i) => {
                  const count = funcionarios?.filter(e => e.nivel_salarial_id === sl.id && e.activo).length || 0
                  return (
                    <tr key={sl.id} style={{ borderBottom: i < (niveis?.length ?? 0) - 1 ? '1px solid #f9fafb' : 'none' }}>
                      <td style={{ padding: '16px' }}>
                        <span style={{ background: '#f0fdf4', color: '#14532d', fontSize: '12px', fontWeight: 700, padding: '5px 12px', borderRadius: '99px', border: '1px solid #bbf7d0' }}>
                          L-{i + 1}
                        </span>
                      </td>
                      <td style={{ padding: '16px', fontSize: '14px', fontWeight: 600, color: '#111827' }}>{sl.nome}</td>
                      <td style={{ padding: '16px', fontSize: '15px', fontWeight: 800, color: '#14532d' }}>{formatCurrency(sl.salario_base)}</td>
                      <td style={{ padding: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '14px', fontWeight: 700, color: count > 0 ? '#16a34a' : '#9ca3af' }}>{count}</span>
                          <span style={{ fontSize: '12px', color: '#9ca3af' }}>colaborador{count !== 1 ? 'es' : ''}</span>
                        </div>
                      </td>
                      <td style={{ padding: '16px', textAlign: 'right' }}>
                        <button style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', background: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>Editar</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </motion.div>
        )}

        {/* Tab Folha salarial */}
        {tab === 'payroll' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #bbf7d0', overflow: 'hidden', marginBottom: '20px' }}>
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: '15px', fontWeight: 800, color: '#14532d', margin: 0 }}>Histórico de Processamentos</p>
                  <p style={{ fontSize: '12px', color: '#6b7280', margin: '4px 0 0' }}>Gestão de pagamentos e obrigações (INSS)</p>
                </div>
                <button
                  onClick={() => setShowPayroll(true)}
                  style={{ padding: '12px 20px', borderRadius: '12px', background: '#15803d', color: '#fff', border: 'none', fontSize: '13px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <TrendingUp size={16} /> Processar Folha do Mês
                </button>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9fafb' }}>
                    {['Mês / Ano', 'Qtd. Funcionários', 'Total Bruto', 'INSS (Escola)', 'Processado em', ''].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {folhas?.map((f, i) => (
                    <tr key={f.id} style={{ borderBottom: i < (folhas?.length ?? 0) - 1 ? '1px solid #f9fafb' : 'none' }}>
                      <td style={{ padding: '16px', fontSize: '14px', fontWeight: 700, color: '#111827' }}>{f.mes}/{f.ano}</td>
                      <td style={{ padding: '16px', fontSize: '13px', color: '#374151' }}>{funcionarios?.filter(e => e.activo).length} funcionários</td>
                      <td style={{ padding: '16px', fontSize: '14px', fontWeight: 700, color: '#14532d' }}>{formatCurrency(f.total_bruto)}</td>
                      <td style={{ padding: '16px', fontSize: '13px', color: '#d97706', fontWeight: 600 }}>{formatCurrency(f.total_inss_escola)}</td>
                      <td style={{ padding: '16px', fontSize: '12px', color: '#6b7280' }}>{formatDate(f.data_processamento)}</td>
                      <td style={{ padding: '16px', textAlign: 'right' }}>
                        <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#15803d' }}><Eye size={18} /></button>
                      </td>
                    </tr>
                  ))}
                  {folhas?.length === 0 && (
                    <tr><td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>Nenhuma folha processada ainda.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </main>

      {/* Modais */}
      <AnimatePresence>
        {showModal && <NovoFuncionarioModal onClose={() => setShowModal(false)} niveis={niveis || []} />}
        {showPayroll && <ProcessarFolhaModal onClose={() => setShowPayroll(false)} total={totalFolha} count={funcionarios?.filter(e => e.activo).length || 0} />}
      </AnimatePresence>
    </>
  )
}

function NovoFuncionarioModal({ onClose, niveis }: { onClose: () => void, niveis: any[] }) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<FuncionarioFormData>({
    nome: '', cargo: '', nivel_salarial_id: niveis[0]?.id || '', data_admissao: new Date().toISOString().split('T')[0]
  })
  const createMutation = useCreateFuncionario()

  const handleSave = async () => {
    if (!formData.nome || !formData.cargo) return alert('Preencha os campos obrigatórios')
    setLoading(true)
    try {
      await createMutation.mutateAsync(formData)
      onClose()
    } catch (err: any) {
      alert('Erro: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={modalOverlayStyle}>
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} style={modalContentStyle}>
        <div style={{ padding: '24px 32px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#14532d', margin: 0 }}>Novo Funcionário</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
        </div>
        <div style={{ padding: '24px 32px' }}>
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Nome Completo</label>
            <input value={formData.nome} onChange={e => setFormData(d => ({ ...d, nome: e.target.value }))} placeholder="Ex: João da Silva" style={fieldStyle} />
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Função / Cargo</label>
            <input value={formData.cargo} onChange={e => setFormData(d => ({ ...d, cargo: e.target.value }))} placeholder="Ex: Professor de Matemática" style={fieldStyle} />
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Nível Salarial</label>
            <select value={formData.nivel_salarial_id} onChange={e => setFormData(d => ({ ...d, nivel_salarial_id: e.target.value }))} style={fieldStyle}>
              {niveis.map(n => <option key={n.id} value={n.id}>{n.nome} ({formatCurrency(n.salario_base)})</option>)}
            </select>
          </div>
          <div style={{ marginBottom: '24px' }}>
            <label style={labelStyle}>Data de Admissão</label>
            <input type="date" value={formData.data_admissao} onChange={e => setFormData(d => ({ ...d, data_admissao: e.target.value }))} style={fieldStyle} />
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={onClose} style={{ flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #e5e7eb', background: '#fff', fontWeight: 600, cursor: 'pointer' }}>Cancelar</button>
            <button 
              disabled={loading}
              onClick={handleSave} 
              style={{ flex: 1, padding: '12px', borderRadius: '10px', background: '#15803d', color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : 'Guardar'}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

function ProcessarFolhaModal({ onClose, total, count }: { onClose: () => void, total: number, count: number }) {
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const processarMutation = useProcessarFolha()
  const now = new Date()

  const handleConfirm = async () => {
    setLoading(true)
    try {
      await processarMutation.mutateAsync({ mes: now.getMonth() + 1, ano: now.getFullYear() })
      setDone(true)
    } catch (err: any) {
      alert('Erro: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={modalOverlayStyle}>
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} style={{ ...modalContentStyle, maxWidth: '420px', textAlign: 'center' }}>
        <div style={{ padding: '32px' }}>
          {done ? (
            <div>
              <div style={{ width: '64px', height: '64px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: '#16a34a' }}><CheckCircle size={32} /></div>
              <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#14532d', margin: '0 0 8px' }}>Folha Processada!</h3>
              <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 24px' }}>Os salários do mês foram registados e as obrigações fiscais calculadas.</p>
              <button onClick={onClose} style={{ width: '100%', padding: '12px', borderRadius: '10px', background: '#15803d', color: '#fff', border: 'none', fontWeight: 600, cursor: 'pointer' }}>Fechar</button>
            </div>
          ) : (
            <>
              <div style={{ width: '64px', height: '64px', background: '#f0fdf4', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '28px' }}>💰</div>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#14532d', margin: '0 0 8px' }}>Confirmar Processamento</h3>
              <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 16px' }}>Folha Salarial de <strong>Abril {now.getFullYear()}</strong></p>
              <div style={{ background: '#f9fafb', padding: '16px', borderRadius: '12px', border: '1px solid #e5e7eb', marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '13px', color: '#6b7280' }}>Total Bruto</span>
                  <span style={{ fontSize: '15px', fontWeight: 800, color: '#14532d' }}>{formatCurrency(total)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>Funcionários</span>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#111827' }}>{count} colaboradores</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={onClose} style={{ flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #e5e7eb', background: '#fff', fontWeight: 600, cursor: 'pointer' }}>Cancelar</button>
                <button 
                  disabled={loading}
                  onClick={handleConfirm} 
                  style={{ flex: 2, padding: '12px', borderRadius: '10px', background: '#15803d', color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : 'Confirmar e Processar'}
                </button>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

const modalOverlayStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px' } as const
const modalContentStyle = { background: '#fff', borderRadius: '24px', width: '100%', maxWidth: '500px', display: 'flex', flexDirection: 'column', maxHeight: '90vh', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' } as const
const fieldStyle = { width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e5e7eb', background: '#f9fafb', fontSize: '14px', outline: 'none', boxSizing: 'border-box' as const }
const labelStyle = { display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' } as const