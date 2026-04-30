'use client'

import { useState } from 'react'
import { Topbar } from '@/components/layout/topbar'
import { 
  useFaturas, useDespesas, useDashboardMetrics, 
  useAlunos, useFaturasByAluno, useRegistarPagamento, 
  useCreateDespesa 
} from '@/lib/queries/hooks'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils'
import { 
  Search, Plus, CheckCircle, X, Filter, DollarSign, 
  ArrowUpRight, ArrowDownRight, Wallet, Loader2, AlertTriangle,
  Receipt, Landmark, CreditCard, ChevronRight
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import type { MetodoPagamento, Fatura } from '@/types'

const statusStyle: Record<string, { label: string; bg: string; color: string }> = {
  'Pago':      { label: 'Pago',      bg: '#dcfce7', color: '#166534' },
  'Pendente':  { label: 'Pendente',  bg: '#fef9c3', color: '#854d0e' },
  'Em Atraso': { label: 'Em atraso', bg: '#fee2e2', color: '#991b1b' },
}

export default function FinanceiroPage() {
  const [tab, setTab] = useState<'payments'|'overdue'|'expenses'>('payments')
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [showRegModal, setShowRegModal] = useState(false)
  const [showDespModal, setShowDespModal] = useState(false)

  const { data: metrics, isLoading: loadingMetrics } = useDashboardMetrics()
  const { data: faturas, isLoading: loadingFaturas } = useFaturas({ 
    search: search.length > 2 ? search : undefined,
    status: tab === 'overdue' ? 'Em Atraso' : (filterStatus !== 'all' ? filterStatus : undefined)
  })
  const { data: despesas, isLoading: loadingDespesas } = useDespesas()

  const tabStyle = (t: string) => ({
    padding: '10px 24px', borderRadius: '12px', fontSize: '13px', fontWeight: 700,
    cursor: 'pointer', border: 'none', transition: 'all 0.2s',
    background: tab === t ? '#15803d' : 'transparent',
    color: tab === t ? '#fff' : '#6b7280',
  })

  return (
    <>
      <Topbar
        title="Gestão Financeira"
        action={{ label: 'Registar Receita', onClick: () => setShowRegModal(true) }}
      />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        {/* Métrica de Performance Financeira */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          {[
            { label: 'Receita do Mês', value: formatCurrency(metrics?.receita_mes ?? 0), color: '#16a34a', icon: ArrowUpRight, sub: 'Entradas Liquidadas' },
            { label: 'Valor em Atraso', value: formatCurrency(metrics?.valor_atraso ?? 0), color: '#dc2626', icon: AlertTriangle, sub: `${metrics?.faturas_atraso ?? 0} Facturas Pendentes` },
            { label: 'Despesas Gerais', value: formatCurrency(metrics?.despesas_mes ?? 0), color: '#d97706', icon: ArrowDownRight, sub: 'Saídas Operacionais' },
            { label: 'Saldo de Caixa', value: formatCurrency((metrics?.receita_mes ?? 0) - (metrics?.despesas_mes ?? 0)), color:'#14532d', icon: Wallet, sub: 'Balanço do Período' },
          ].map(m => (
            <motion.div 
              key={m.label} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ background: '#fff', borderRadius: '20px', padding: '24px', border: '1px solid #bbf7d0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <p style={{ fontSize: '12px', fontWeight: 700, color: '#6b7280', margin: 0, textTransform: 'uppercase' }}>{m.label}</p>
                <div style={{ padding: '8px', borderRadius: '10px', background: '#f9fafb' }}>
                  <m.icon size={16} color={m.color} />
                </div>
              </div>
              <p style={{ fontSize: '24px', fontWeight: 800, color: m.color, margin: '0 0 6px', lineHeight: 1 }}>{m.value}</p>
              <p style={{ fontSize: '11px', color: '#9ca3af', margin: 0, fontWeight: 600 }}>{m.sub}</p>
            </motion.div>
          ))}
        </div>

        {/* Navegação e Filtros */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '4px', background: '#fff', padding: '4px', borderRadius: '16px', border: '1px solid #bbf7d0', width: 'fit-content' }}>
            <button style={tabStyle('payments')} onClick={() => setTab('payments')}>Facturação</button>
            <button style={tabStyle('overdue')}  onClick={() => setTab('overdue')}>Inadimplência</button>
            <button style={tabStyle('expenses')} onClick={() => setTab('expenses')}>Despesas</button>
          </div>
          
          {tab === 'expenses' && (
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowDespModal(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 20px', borderRadius: '14px', background: '#14532d', color: '#fff', border: 'none', fontSize: '14px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(20,83,45,0.2)' }}
            >
              <Plus size={18} /> Nova Despesa
            </motion.button>
          )}
        </div>

        {/* Conteúdo Dinâmico */}
        <AnimatePresence mode="wait">
          {(tab === 'payments' || tab === 'overdue') ? (
            <motion.div 
              key="faturas-tab"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              style={{ background: '#fff', borderRadius: '24px', border: '1px solid #bbf7d0', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
            >
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0fdf4', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', background: '#f9fafb' }}>
                <div style={{ flex: 1, minWidth: '250px', position: 'relative' }}>
                  <Search size={16} color="#9ca3af" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input 
                    value={search} 
                    onChange={e => setSearch(e.target.value)} 
                    placeholder="Pesquisar por nome de aluno..."
                    style={{ width: '100%', padding: '10px 12px 10px 40px', borderRadius: '12px', border: '1px solid #e5e7eb', background: '#fff', fontSize: '14px', outline: 'none' }} 
                  />
                </div>
                {tab === 'payments' && (
                  <select 
                    value={filterStatus} 
                    onChange={e => setFilterStatus(e.target.value)}
                    style={{ padding: '10px 16px', borderRadius: '12px', border: '1px solid #e5e7eb', background: '#fff', fontSize: '14px', outline: 'none', color: '#374151', cursor: 'pointer' }}
                  >
                    <option value="all">Todos os Estados</option>
                    <option value="Pago">Pago</option>
                    <option value="Pendente">Pendente</option>
                    <option value="Em Atraso">Em Atraso</option>
                  </select>
                )}
              </div>
              
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#fff' }}>
                      {['Entidade','Descrição','Vencimento','Pagamento','Valor','Estado'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '16px 24px', fontSize: '11px', fontWeight: 800, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {loadingFaturas ? (
                      [...Array(5)].map((_, i) => (
                        <tr key={`skel-${i}`}><td colSpan={6} style={{ padding: '24px' }}><div style={{ height: '24px', background: '#f3f4f6', borderRadius: '6px', animation: 'pulse 2s infinite' }} /></td></tr>
                      ))
                    ) : (
                      (faturas || []).map((f, i) => {
                        const st = statusStyle[f.status] || { label: f.status, bg: '#f3f4f6', color: '#374151' }
                        return (
                          <motion.tr 
                            key={f.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            whileHover={{ backgroundColor: '#f9fafb' }}
                            style={{ borderBottom: i < (faturas?.length ?? 0) - 1 ? '1px solid #f9fafb' : 'none' }}
                          >
                            <td style={{ padding: '16px 24px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 800 }}>{f.aluno?.nome[0]}</div>
                                <div>
                                  <p style={{ fontSize: '14px', fontWeight: 700, color: '#111827', margin: 0 }}>{f.aluno?.nome}</p>
                                  <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>ID: {f.aluno?.doc_numero}</p>
                                </div>
                              </div>
                            </td>
                            <td style={{ padding: '16px 24px', fontSize: '13px', color: '#374151', fontWeight: 600 }}>{f.tipo}</td>
                            <td style={{ padding: '16px 24px', fontSize: '13px', color: '#6b7280' }}>{formatDate(f.data_vencimento)}</td>
                            <td style={{ padding: '16px 24px', fontSize: '13px', color: '#6b7280' }}>{f.data_pagamento ? formatDate(f.data_pagamento) : '—'}</td>
                            <td style={{ padding: '16px 24px', fontSize: '14px', fontWeight: 800, color: '#14532d' }}>{formatCurrency(f.valor)}</td>
                            <td style={{ padding: '16px 24px' }}>
                              <span style={{ background: st.bg, color: st.color, fontSize: '10px', fontWeight: 800, padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase' }}>
                                {st.label}
                              </span>
                            </td>
                          </motion.tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
                {!loadingFaturas && (faturas?.length === 0) && (
                  <div style={{ padding: '100px 40px', textAlign: 'center', color: '#9ca3af' }}>
                    <Receipt size={48} style={{ margin: '0 auto 16px', opacity: 0.1 }} />
                    <p style={{ fontSize: '15px', fontWeight: 500 }}>Nenhum registo financeiro encontrado para esta selecção.</p>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="expenses-tab"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              style={{ background: '#fff', borderRadius: '24px', border: '1px solid #bbf7d0', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
            >
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f9fafb' }}>
                      {['Categoria','Descrição / Motivo','Data de Saída','Valor'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '16px 24px', fontSize: '11px', fontWeight: 800, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {loadingDespesas ? (
                       [...Array(5)].map((_, i) => (
                        <tr key={`skel-d-${i}`}><td colSpan={4} style={{ padding: '24px' }}><div style={{ height: '24px', background: '#f3f4f6', borderRadius: '6px', animation: 'pulse 2s infinite' }} /></td></tr>
                      ))
                    ) : (
                      (despesas || []).map((e, i) => (
                        <tr key={e.id} style={{ borderBottom: i < (despesas?.length ?? 0) - 1 ? '1px solid #f9fafb' : 'none' }}>
                          <td style={{ padding: '18px 24px' }}>
                            <span style={{ background: '#fee2e2', color: '#991b1b', fontSize: '10px', fontWeight: 800, padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase' }}>{e.categoria}</span>
                          </td>
                          <td style={{ padding: '18px 24px', fontSize: '14px', color: '#374151', fontWeight: 600 }}>{e.descricao}</td>
                          <td style={{ padding: '18px 24px', fontSize: '13px', color: '#6b7280' }}>{formatDate(e.data)}</td>
                          <td style={{ padding: '18px 24px', fontSize: '15px', fontWeight: 800, color: '#dc2626' }}>{formatCurrency(e.valor)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                {!loadingDespesas && (despesas?.length === 0) && (
                  <div style={{ padding: '100px 40px', textAlign: 'center', color: '#9ca3af' }}>
                    <Landmark size={48} style={{ margin: '0 auto 16px', opacity: 0.1 }} />
                    <p style={{ fontSize: '15px', fontWeight: 500 }}>Nenhuma despesa registada no período actual.</p>
                  </div>
                )}
              </div>
              <div style={{ padding: '24px 32px', borderTop: '1px solid #f0fdf4', display: 'flex', justifyContent: 'flex-end', background: '#f9fafb' }}>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 4px', fontWeight: 600, textTransform: 'uppercase' }}>Total de Saídas Operacionais</p>
                  <p style={{ color: '#dc2626', fontSize: '24px', fontWeight: 800, margin: 0 }}>{formatCurrency(metrics?.despesas_mes ?? 0)}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modais */}
      <AnimatePresence>
        {showRegModal && <RegistarPagamentoModal onClose={() => setShowRegModal(false)} />}
        {showDespModal && <NovaDespesaModal onClose={() => setShowDespModal(false)} />}
      </AnimatePresence>
    </>
  )
}

// ─── MODAL REGISTAR PAGAMENTO ─────────────────────────────────────────────────
function RegistarPagamentoModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<1|2|3>(1)
  const [search, setSearch] = useState('')
  const [selectedStudent, setStudent] = useState<any>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [method, setMethod] = useState<MetodoPagamento>('Dinheiro')
  const [ref, setRef] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const { data: students } = useAlunos({ search: search.length > 2 ? search : undefined })
  const { data: unpaidInvoices, isLoading: loadingInvoices } = useFaturasByAluno(selectedStudent?.id)
  const registarPagamentoMutation = useRegistarPagamento()

  const toggleId = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  const handleConfirm = async () => {
    if (selectedIds.length === 0) return
    setLoading(true)
    try {
      await registarPagamentoMutation.mutateAsync({
        fatura_ids: selectedIds,
        metodo_pagamento: method,
        data_pagamento: new Date().toISOString().split('T')[0],
        referencia: ref || undefined
      })
      setDone(true)
    } catch (err: any) {
      alert('Erro: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const total = (unpaidInvoices || []).filter(f => selectedIds.includes(f.id)).reduce((s, f) => s + Number(f.valor), 0)

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={modalOverlayStyle}>
      <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} style={modalContentStyle}>
        
        <div style={{ padding: '24px 32px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#14532d', margin: 0 }}>Registar Fluxo de Caixa</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}><X size={24} /></button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
          {done ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ width: '80px', height: '80px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', color: '#16a34a' }}>
                <CheckCircle size={40} />
              </motion.div>
              <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#14532d', margin: '0 0 12px' }}>Pagamento Processado</h3>
              <p style={{ fontSize: '15px', color: '#6b7280', margin: '0 0 32px', lineHeight: 1.6 }}>A transação foi validada com sucesso e o recibo digital foi enviado ao encarregado.</p>
              <button onClick={onClose} style={{ width: '100%', padding: '14px', borderRadius: '12px', background: '#15803d', color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer' }}>Concluir Operação</button>
            </div>
          ) : (
            <>
              {step === 1 && (
                <div>
                  <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '20px' }}>Identifique o aluno para visualizar as facturas pendentes.</p>
                  <div style={{ position: 'relative', marginBottom: '20px' }}>
                    <Search size={18} color="#9ca3af" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar por Nome ou BI..." autoFocus style={{ ...fieldStyle, paddingLeft: '44px' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {students?.slice(0, 5).map(s => (
                      <motion.div 
                        key={s.id} 
                        whileHover={{ x: 4, backgroundColor: '#f0fdf4' }}
                        onClick={() => { setStudent(s); setStep(2) }}
                        style={{ padding: '16px', borderRadius: '16px', border: '1px solid #bbf7d0', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '16px' }}
                      >
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 800 }}>{s.nome[0]}</div>
                        <div style={{ flex: 1 }}>
                          <p style={{ fontSize: '14px', fontWeight: 700, color: '#111827', margin: 0 }}>{s.nome}</p>
                          <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>BI: {s.doc_numero}</p>
                        </div>
                        <ChevronRight size={18} color="#d1d5db" />
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <div style={{ padding: '16px', background: '#f0fdf4', borderRadius: '16px', marginBottom: '24px', display: 'flex', gap: '16px', alignItems: 'center', border: '1px solid #bbf7d0' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: '#15803d', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 800 }}>{selectedStudent.nome[0]}</div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '14px', fontWeight: 800, color: '#14532d', margin: 0 }}>{selectedStudent.nome}</p>
                      <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>{selectedStudent.doc_numero}</p>
                    </div>
                  </div>
                  <p style={{ fontSize: '13px', fontWeight: 800, color: '#374151', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Facturas em Aberto</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {loadingInvoices ? <div style={{ textAlign: 'center', padding: '20px' }}><Loader2 className="animate-spin inline-block" /></div> : 
                      unpaidInvoices?.filter(f => f.status !== 'Pago').map(f => (
                        <div 
                          key={f.id} 
                          onClick={() => toggleId(f.id)}
                          style={{ padding: '16px', borderRadius: '16px', border: `2px solid ${selectedIds.includes(f.id) ? '#15803d' : '#e5e7eb'}`, background: selectedIds.includes(f.id) ? '#f0fdf4' : '#fff', cursor: 'pointer', transition: 'all 0.2s' }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <p style={{ fontSize: '14px', fontWeight: 700, margin: '0 0 4px', color: selectedIds.includes(f.id) ? '#15803d' : '#111827' }}>{f.tipo}</p>
                              <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>Vencimento: {formatDate(f.data_vencimento)}</p>
                            </div>
                            <span style={{ fontSize: '15px', fontWeight: 800, color: '#14532d' }}>{formatCurrency(f.valor)}</span>
                          </div>
                        </div>
                    ))}
                    {(!loadingInvoices && unpaidInvoices?.filter(f => f.status !== 'Pago').length === 0) && <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: '14px', padding: '20px' }}>Nenhuma factura pendente para este aluno.</p>}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <div style={{ padding: '24px', background: '#f9fafb', borderRadius: '20px', marginBottom: '24px', border: '1px solid #e5e7eb', textAlign: 'center' }}>
                    <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 8px', fontWeight: 700, textTransform: 'uppercase' }}>Total a Liquidar</p>
                    <p style={{ fontSize: '32px', fontWeight: 800, color: '#14532d', margin: 0 }}>{formatCurrency(total)}</p>
                    <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '8px' }}>{selectedIds.length} facturas selecionadas</div>
                  </div>
                  
                  <div style={{ marginBottom: '20px' }}>
                    <label style={labelStyle}>Método de Liquidação</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                      {['Dinheiro', 'M-Pesa', 'Transferência'].map(m => (
                        <button 
                          key={m} 
                          onClick={() => setMethod(m as MetodoPagamento)}
                          style={{ padding: '12px', borderRadius: '12px', border: `2px solid ${method === m ? '#15803d' : '#e5e7eb'}`, background: method === m ? '#f0fdf4' : '#fff', fontSize: '13px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', color: method === m ? '#15803d' : '#6b7280' }}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {(method === 'M-Pesa' || method === 'Transferência') && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                      <label style={labelStyle}>Referência da Transação</label>
                      <input value={ref} onChange={e => setRef(e.target.value)} placeholder="Ex: TXN123456789" style={fieldStyle} />
                    </motion.div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {!done && (
          <div style={{ padding: '24px 32px 32px', borderTop: '1px solid #f0fdf4', display: 'flex', gap: '12px' }}>
            <button 
              onClick={() => step === 1 ? onClose() : setStep(s => (s - 1) as any)}
              style={{ flex: 1, padding: '14px', borderRadius: '12px', border: '1px solid #e5e7eb', background: '#fff', color: '#374151', fontWeight: 700, cursor: 'pointer' }}
            >
              {step === 1 ? 'Cancelar' : 'Voltar'}
            </button>
            <button 
              disabled={loading || (step === 2 && selectedIds.length === 0)}
              onClick={() => step < 3 ? setStep(s => (s + 1) as any) : handleConfirm()}
              style={{ flex: 2, padding: '14px', borderRadius: '12px', background: '#15803d', color: '#fff', border: 'none', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              {loading ? <Loader2 size={20} className="animate-spin" /> : (step < 3 ? 'Continuar' : 'Confirmar Recebimento')}
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

function NovaDespesaModal({ onClose }: { onClose: () => void }) {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState({ categoria: 'Material', descricao: '', valor: 0, data: new Date().toISOString().split('T')[0] })
  const createDespesaMutation = useCreateDespesa()

  const handleSave = async () => {
    if (!data.valor || !data.descricao) return
    setLoading(true)
    try {
      await createDespesaMutation.mutateAsync(data)
      onClose()
    } catch (err: any) {
      alert('Erro: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={modalOverlayStyle}>
      <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} style={{ ...modalContentStyle, maxWidth: '440px' }}>
        <div style={{ padding: '24px 32px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#14532d', margin: 0 }}>Registar Saída de Caixa</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={24} /></button>
        </div>
        <div style={{ padding: '32px' }}>
          <div style={{ marginBottom: '20px' }}>
            <label style={labelStyle}>Categoria da Despesa</label>
            <select value={data.categoria} onChange={e => setData(d => ({ ...d, categoria: e.target.value }))} style={fieldStyle}>
              <option value="Material">Material Didático / Escritório</option>
              <option value="Manutenção">Manutenção de Infraestrutura</option>
              <option value="Serviços">Serviços de Terceiros</option>
              <option value="Energia/Água">Contas de Consumo (Água/Luz)</option>
              <option value="Salários">Complemento Salarial</option>
              <option value="Outros">Outras Despesas</option>
            </select>
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={labelStyle}>Descrição / Justificativa</label>
            <input value={data.descricao} onChange={e => setData(d => ({ ...d, descricao: e.target.value }))} placeholder="Ex: Manutenção do Ar Condicionado" style={fieldStyle} />
          </div>
          <div style={{ marginBottom: '32px' }}>
            <label style={labelStyle}>Valor Bruto (MT)</label>
            <input type="number" value={data.valor} onChange={e => setData(d => ({ ...d, valor: Number(e.target.value) }))} style={{ ...fieldStyle, fontSize: '18px', fontWeight: 800, color: '#dc2626' }} />
          </div>
          <button 
            disabled={loading}
            onClick={handleSave} 
            style={{ width: '100%', padding: '14px', borderRadius: '12px', background: '#dc2626', color: '#fff', border: 'none', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : 'Confirmar Saída'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

const modalOverlayStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px' } as const
const modalContentStyle = { background: '#fff', borderRadius: '24px', width: '100%', maxWidth: '560px', display: 'flex', flexDirection: 'column', maxHeight: '90vh', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' } as const
const fieldStyle = { width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid #e5e7eb', background: '#f9fafb', fontSize: '14px', outline: 'none', boxSizing: 'border-box' as const, transition: 'all 0.2s' }
const labelStyle = { display: 'block', fontSize: '11px', fontWeight: 800, color: '#374151', marginBottom: '8px', textTransform: 'uppercase' as const, letterSpacing: '0.05em' }