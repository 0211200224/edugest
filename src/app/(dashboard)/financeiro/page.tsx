'use client'

import { useState } from 'react'
import { Topbar } from '@/components/layout/topbar'
import { students, payments, expenses, dashboardMetrics } from '@/lib/mock-data'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Search, Plus, CheckCircle, X } from 'lucide-react'
import type { Student, Payment } from '@/types'

const statusStyle: Record<string, { label: string; bg: string; color: string }> = {
  paid:    { label: 'Pago',      bg: '#dcfce7', color: '#166534' },
  pending: { label: 'Pendente',  bg: '#fef9c3', color: '#854d0e' },
  overdue: { label: 'Em atraso', bg: '#fee2e2', color: '#991b1b' },
}

const MONTHS = [
  'Janeiro','Fevereiro','Marco','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'
]

const MONTHLY_FEE = 450

export default function FinanceiroPage() {
  const [tab, setTab]                   = useState<'payments'|'overdue'|'expenses'>('payments')
  const [search, setSearch]             = useState('')
  const [filterStatus, setFilter]       = useState('all')
  const [showRegModal, setShowRegModal] = useState(false)
  const [paidIds, setPaidIds]           = useState<string[]>([])

  const allPayments = payments.map(p =>
    paidIds.includes(p.id)
      ? { ...p, status: 'paid' as const, paidAt: new Date().toISOString().split('T')[0] }
      : p
  )

  const filtered = allPayments.filter(p => {
    const matchSearch = p.studentName.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'all' || p.status === filterStatus
    return matchSearch && matchStatus
  })

  const overdue   = allPayments.filter(p => p.status === 'overdue')
  const totalIn   = allPayments.filter(p => p.status === 'paid').reduce((s,p) => s + p.amount, 0)
  const totalOut  = expenses.reduce((s,e) => s + e.amount, 0)
  const overdueAmt= overdue.reduce((s,p) => s + p.amount, 0)
  const revPct    = Math.round((totalIn / dashboardMetrics.revenueTarget) * 100)

  function handlePaid(ids: string[]) {
    setPaidIds(prev => [...prev, ...ids])
  }

  const tabStyle = (t: string) => ({
    padding: '8px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 500,
    cursor: 'pointer', border: 'none',
    background: tab === t ? '#15803d' : 'transparent',
    color: tab === t ? '#fff' : '#6b7280',
  })

  return (
    <>
      <Topbar
        title="Financeiro"
        action={{ label: '+ Registar pagamento', onClick: () => setShowRegModal(true) }}
      />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        {/* Metricas */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
          {[
            { label: 'Recebido este mes',  value: formatCurrency(totalIn),       color: '#16a34a', sub: `${revPct}% da meta`,        pct: revPct,  barColor: '#16a34a' },
            { label: 'Em atraso',          value: formatCurrency(overdueAmt),    color: '#dc2626', sub: `${overdue.length} alunos`,  pct: 20,      barColor: '#dc2626' },
            { label: 'Despesas do mes',    value: formatCurrency(totalOut),      color: '#d97706', sub: `${expenses.length} registos`,pct: 35,     barColor: '#d97706' },
            { label: 'Saldo do mes',       value: formatCurrency(totalIn-totalOut),color:'#14532d',sub: 'Entradas - saidas',          pct: 65,      barColor: '#15803d' },
          ].map(m => (
            <div key={m.label} style={{ background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #bbf7d0' }}>
              <p style={{ fontSize: '11px', fontWeight: 500, color: '#6b7280', margin: '0 0 6px' }}>{m.label}</p>
              <p style={{ fontSize: '17px', fontWeight: 700, color: m.color, margin: '0 0 4px', lineHeight: 1 }}>{m.value}</p>
              <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0 0 8px' }}>{m.sub}</p>
              <div style={{ height: '4px', background: '#f3f4f6', borderRadius: '99px' }}>
                <div style={{ height: '4px', borderRadius: '99px', background: m.barColor, width: `${Math.min(m.pct,100)}%` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', background: '#fff', padding: '4px', borderRadius: '10px', border: '1px solid #bbf7d0', width: 'fit-content' }}>
          <button style={tabStyle('payments')} onClick={() => setTab('payments')}>Todos os pagamentos</button>
          <button style={tabStyle('overdue')}  onClick={() => setTab('overdue')}>Em atraso ({overdue.length})</button>
          <button style={tabStyle('expenses')} onClick={() => setTab('expenses')}>Despesas internas</button>
        </div>

        {/* Tab Pagamentos */}
        {(tab === 'payments' || tab === 'overdue') && (
          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #f0fdf4', display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <Search size={14} color="#9ca3af" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar por aluno..."
                  style={{ width: '100%', padding: '8px 12px 8px 32px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' as const }} />
              </div>
              {tab === 'payments' && (
                <select value={filterStatus} onChange={e => setFilter(e.target.value)}
                  style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', color: '#374151' }}>
                  <option value="all">Todos</option>
                  <option value="paid">Pagos</option>
                  <option value="pending">Pendentes</option>
                  <option value="overdue">Em atraso</option>
                </select>
              )}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  {['Aluno','Turma','Mes','Vencimento','Pagamento','Valor','Estado'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(tab === 'overdue' ? overdue : filtered).map((p, i) => {
                  const st  = statusStyle[p.status]
                  const list = tab === 'overdue' ? overdue : filtered
                  return (
                    <tr key={p.id} style={{ borderBottom: i < list.length-1 ? '1px solid #f9fafb' : 'none' }}>
                      <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 500, color: '#111827' }}>{p.studentName}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{p.className}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#374151' }}>{p.month}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{formatDate(p.dueDate)}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{p.paidAt ? formatDate(p.paidAt) : '—'}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: '#14532d' }}>{formatCurrency(p.amount)}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ background: st.bg, color: st.color, fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px' }}>{st.label}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {(tab === 'overdue' ? overdue : filtered).length === 0 && (
              <div style={{ padding: '40px', textAlign: 'center', color: '#9ca3af', fontSize: '13px' }}>Nenhum pagamento encontrado</div>
            )}
          </div>
        )}

        {/* Tab Despesas */}
        {tab === 'expenses' && (
          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  {['Categoria','Descricao','Data','Valor'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {expenses.map((e, i) => (
                  <tr key={e.id} style={{ borderBottom: i < expenses.length-1 ? '1px solid #f9fafb' : 'none' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ background: '#fef9c3', color: '#854d0e', fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px' }}>{e.category}</span>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '13px', color: '#374151' }}>{e.description}</td>
                    <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{formatDate(e.date)}</td>
                    <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 600, color: '#dc2626' }}>{formatCurrency(e.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ padding: '16px', borderTop: '1px solid #f0fdf4', display: 'flex', justifyContent: 'flex-end' }}>
              <span style={{ fontSize: '13px', color: '#6b7280' }}>Total: <strong style={{ color: '#dc2626' }}>{formatCurrency(totalOut)}</strong></span>
            </div>
          </div>
        )}
      </main>

      {/* Modal registar pagamento */}
      {showRegModal && (
        <RegistarPagamentoModal
          onClose={() => setShowRegModal(false)}
          onConfirm={handlePaid}
          allPayments={allPayments}
        />
      )}
    </>
  )
}

// ─── MODAL REGISTAR PAGAMENTO ─────────────────────────────────────────────────
function RegistarPagamentoModal({
  onClose, onConfirm, allPayments
}: {
  onClose: () => void
  onConfirm: (ids: string[]) => void
  allPayments: Payment[]
}) {
  const [step, setStep]               = useState<1|2|3>(1)
  const [searchStudent, setSearch]    = useState('')
  const [selectedStudent, setStudent] = useState<Student | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [paymentType, setPayType]     = useState<'mensal'|'anual'>('mensal')
  const [method, setMethod]           = useState('cash')
  const [date, setDate]               = useState(new Date().toISOString().split('T')[0])
  const [done, setDone]               = useState(false)

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchStudent.toLowerCase()) ||
    s.docNumber.toLowerCase().includes(searchStudent.toLowerCase())
  )

  const studentPayments = selectedStudent
    ? allPayments.filter(p => p.studentId === selectedStudent.id && p.status !== 'paid')
    : []

  const annualPayments = selectedStudent
    ? allPayments.filter(p => p.studentId === selectedStudent.id)
    : []

  const unpaidAll = annualPayments.filter(p => p.status !== 'paid')

  function toggleId(id: string) {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  function selectAll() {
    if (paymentType === 'anual') {
      setSelectedIds(unpaidAll.map(p => p.id))
    }
  }

  function handleConfirm() {
    onConfirm(selectedIds)
    setDone(true)
  }

  const totalSelected = selectedIds.length * MONTHLY_FEE

  const fieldStyle = { width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' as const }
  const labelStyle = { display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '6px' } as const

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
      <div style={{ background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '560px', margin: '16px', boxSizing: 'border-box', maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

        {/* Header */}
        <div style={{ padding: '24px 28px 16px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#14532d', margin: 0 }}>Registar pagamento</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex' }}>
            <X size={20} />
          </button>
        </div>

        {/* Steps indicator */}
        {!done && (
          <div style={{ padding: '12px 28px', borderBottom: '1px solid #f0fdf4', display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
            {[
              { n: 1, label: 'Seleccionar aluno' },
              { n: 2, label: 'Escolher meses' },
              { n: 3, label: 'Confirmar' },
            ].map((s, i) => (
              <div key={s.n} style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: i < 2 ? 1 : 'none' }}>
                <div style={{
                  width: '24px', height: '24px', borderRadius: '50%', flexShrink: 0,
                  background: step >= s.n ? '#15803d' : '#f3f4f6',
                  color: step >= s.n ? '#fff' : '#9ca3af',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '11px', fontWeight: 700,
                }}>{step > s.n ? '✓' : s.n}</div>
                <span style={{ fontSize: '11px', color: step === s.n ? '#14532d' : '#9ca3af', fontWeight: step === s.n ? 600 : 400 }}>{s.label}</span>
                {i < 2 && <div style={{ flex: 1, height: '1px', background: step > s.n ? '#15803d' : '#e5e7eb' }} />}
              </div>
            ))}
          </div>
        )}

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 28px' }}>

          {done ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ width: '60px', height: '60px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <CheckCircle size={28} color="#16a34a" />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#14532d', margin: '0 0 8px' }}>Pagamento registado!</h3>
              <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 4px' }}>
                {selectedIds.length} {selectedIds.length === 1 ? 'mensalidade paga' : 'mensalidades pagas'}
              </p>
              <p style={{ fontSize: '16px', fontWeight: 700, color: '#14532d', margin: '0 0 24px' }}>
                Total: {formatCurrency(totalSelected)}
              </p>
              <button onClick={onClose} style={{ padding: '10px 28px', borderRadius: '8px', background: '#15803d', color: '#fff', border: 'none', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                Fechar
              </button>
            </div>
          ) : (

            <>
              {/* Step 1 — Seleccionar aluno */}
              {step === 1 && (
                <div>
                  <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 16px' }}>
                    Pesquise o aluno pelo nome ou numero de documento.
                  </p>
                  <div style={{ position: 'relative', marginBottom: '16px' }}>
                    <Search size={14} color="#9ca3af" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      value={searchStudent}
                      onChange={e => setSearch(e.target.value)}
                      placeholder="Nome ou numero do documento..."
                      autoFocus
                      style={{ ...fieldStyle, paddingLeft: '32px' }}
                    />
                  </div>

                  {searchStudent.length > 0 && (
                    <div style={{ border: '1px solid #bbf7d0', borderRadius: '10px', overflow: 'hidden' }}>
                      {filteredStudents.length === 0 ? (
                        <div style={{ padding: '20px', textAlign: 'center', color: '#9ca3af', fontSize: '13px' }}>Nenhum aluno encontrado</div>
                      ) : (
                        filteredStudents.slice(0, 8).map((s, i) => {
                          const sPays = allPayments.filter(p => p.studentId === s.id)
                          const overdueCount = sPays.filter(p => p.status === 'overdue').length
                          const pendingCount = sPays.filter(p => p.status === 'pending').length
                          return (
                            <div
                              key={s.id}
                              onClick={() => { setStudent(s); setSearch(s.name) }}
                              style={{
                                display: 'flex', alignItems: 'center', gap: '12px',
                                padding: '12px 14px', cursor: 'pointer',
                                borderBottom: i < filteredStudents.slice(0,8).length-1 ? '1px solid #f0fdf4' : 'none',
                                background: selectedStudent?.id === s.id ? '#f0fdf4' : '#fff',
                              }}
                              onMouseEnter={e => (e.currentTarget.style.background = '#f0fdf4')}
                              onMouseLeave={e => (e.currentTarget.style.background = selectedStudent?.id === s.id ? '#f0fdf4' : '#fff')}
                            >
                              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: s.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                                {s.photoInitials}
                              </div>
                              <div style={{ flex: 1 }}>
                                <p style={{ fontSize: '13px', fontWeight: 600, color: '#111827', margin: '0 0 2px' }}>{s.name}</p>
                                <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{s.className} · {s.docNumber}</p>
                              </div>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                {overdueCount > 0 && (
                                  <span style={{ background: '#fee2e2', color: '#991b1b', fontSize: '10px', fontWeight: 600, padding: '2px 7px', borderRadius: '99px' }}>
                                    {overdueCount} atraso
                                  </span>
                                )}
                                {pendingCount > 0 && (
                                  <span style={{ background: '#fef9c3', color: '#854d0e', fontSize: '10px', fontWeight: 600, padding: '2px 7px', borderRadius: '99px' }}>
                                    {pendingCount} pendente
                                  </span>
                                )}
                              </div>
                            </div>
                          )
                        })
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Step 2 — Escolher meses */}
              {step === 2 && selectedStudent && (
                <div>
                  {/* Info aluno */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', background: '#f0fdf4', borderRadius: '10px', marginBottom: '20px', border: '1px solid #bbf7d0' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: selectedStudent.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                      {selectedStudent.photoInitials}
                    </div>
                    <div>
                      <p style={{ fontSize: '13px', fontWeight: 600, color: '#14532d', margin: 0 }}>{selectedStudent.name}</p>
                      <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{selectedStudent.className} · {selectedStudent.docNumber}</p>
                    </div>
                  </div>

                  {/* Tipo de pagamento */}
                  <div style={{ marginBottom: '20px' }}>
                    <label style={labelStyle}>Tipo de pagamento</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {[
                        { value: 'mensal', label: 'Mensal', desc: 'Seleccionar meses individualmente' },
                        { value: 'anual',  label: 'Anual',  desc: 'Pagar todos os meses em atraso' },
                      ].map(t => (
                        <div
                          key={t.value}
                          onClick={() => {
                            setPayType(t.value as 'mensal'|'anual')
                            if (t.value === 'anual') {
                              setSelectedIds(unpaidAll.map(p => p.id))
                            } else {
                              setSelectedIds([])
                            }
                          }}
                          style={{
                            flex: 1, padding: '12px 14px', borderRadius: '10px', cursor: 'pointer',
                            border: `2px solid ${paymentType === t.value ? '#15803d' : '#e5e7eb'}`,
                            background: paymentType === t.value ? '#f0fdf4' : '#fff',
                          }}
                        >
                          <p style={{ fontSize: '13px', fontWeight: 700, color: paymentType === t.value ? '#14532d' : '#374151', margin: '0 0 2px' }}>{t.label}</p>
                          <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{t.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Lista de mensalidades */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <label style={{ ...labelStyle, marginBottom: 0 }}>
                        {paymentType === 'anual' ? 'Mensalidades em atraso / pendentes' : 'Seleccione os meses a pagar'}
                      </label>
                      {paymentType === 'mensal' && studentPayments.length > 0 && (
                        <button
                          onClick={() => setSelectedIds(studentPayments.map(p => p.id))}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', color: '#15803d', fontWeight: 500 }}
                        >
                          Seleccionar todos
                        </button>
                      )}
                    </div>

                    {studentPayments.length === 0 ? (
                      <div style={{ padding: '20px', textAlign: 'center', background: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
                        <CheckCircle size={24} color="#16a34a" style={{ margin: '0 auto 8px', display: 'block' }} />
                        <p style={{ fontSize: '13px', color: '#14532d', fontWeight: 600, margin: '0 0 4px' }}>Sem pagamentos em atraso</p>
                        <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Este aluno esta em dia com todos os pagamentos.</p>
                      </div>
                    ) : (
                      <div style={{ border: '1px solid #e5e7eb', borderRadius: '10px', overflow: 'hidden' }}>
                        {studentPayments.map((p, i) => {
                          const checked = selectedIds.includes(p.id)
                          const st = statusStyle[p.status]
                          return (
                            <div
                              key={p.id}
                              onClick={() => paymentType === 'mensal' && toggleId(p.id)}
                              style={{
                                display: 'flex', alignItems: 'center', gap: '12px',
                                padding: '12px 14px', cursor: paymentType === 'mensal' ? 'pointer' : 'default',
                                borderBottom: i < studentPayments.length-1 ? '1px solid #f3f4f6' : 'none',
                                background: checked ? '#f0fdf4' : '#fff',
                              }}
                            >
                              {paymentType === 'mensal' && (
                                <div style={{
                                  width: '18px', height: '18px', borderRadius: '4px', flexShrink: 0,
                                  border: `2px solid ${checked ? '#15803d' : '#d1d5db'}`,
                                  background: checked ? '#15803d' : '#fff',
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                  {checked && <span style={{ color: '#fff', fontSize: '11px', fontWeight: 700 }}>✓</span>}
                                </div>
                              )}
                              <div style={{ flex: 1 }}>
                                <p style={{ fontSize: '13px', fontWeight: 500, color: '#111827', margin: '0 0 2px' }}>{p.month}</p>
                                <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>Vencimento: {formatDate(p.dueDate)}</p>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ fontSize: '13px', fontWeight: 700, color: '#14532d' }}>{formatCurrency(p.amount)}</span>
                                <span style={{ background: st.bg, color: st.color, fontSize: '10px', fontWeight: 600, padding: '2px 7px', borderRadius: '99px' }}>{st.label}</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  {/* Total seleccionado */}
                  {selectedIds.length > 0 && (
                    <div style={{ marginTop: '16px', padding: '12px 14px', background: '#dcfce7', borderRadius: '10px', border: '1px solid #bbf7d0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '13px', color: '#14532d', fontWeight: 500 }}>
                        {selectedIds.length} {selectedIds.length === 1 ? 'mensalidade' : 'mensalidades'} seleccionada{selectedIds.length !== 1 ? 's' : ''}
                      </span>
                      <span style={{ fontSize: '15px', fontWeight: 700, color: '#14532d' }}>{formatCurrency(totalSelected)}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Step 3 — Confirmar */}
              {step === 3 && selectedStudent && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', background: '#f0fdf4', borderRadius: '10px', marginBottom: '20px', border: '1px solid #bbf7d0' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: selectedStudent.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                      {selectedStudent.photoInitials}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '13px', fontWeight: 600, color: '#14532d', margin: 0 }}>{selectedStudent.name}</p>
                      <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{selectedStudent.className}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: '18px', fontWeight: 700, color: '#14532d', margin: 0 }}>{formatCurrency(totalSelected)}</p>
                      <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{selectedIds.length} mensalidade{selectedIds.length !== 1 ? 's' : ''}</p>
                    </div>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={labelStyle}>Metodo de pagamento</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {[
                        { value: 'cash',     label: 'Dinheiro' },
                        { value: 'transfer', label: 'Transferencia' },
                        { value: 'check',    label: 'Cheque' },
                      ].map(m => (
                        <button key={m.value} onClick={() => setMethod(m.value)} style={{
                          flex: 1, padding: '10px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
                          border: `2px solid ${method === m.value ? '#15803d' : '#e5e7eb'}`,
                          background: method === m.value ? '#f0fdf4' : '#fff',
                          color: method === m.value ? '#14532d' : '#374151',
                          fontWeight: method === m.value ? 600 : 400,
                        }}>
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <label style={labelStyle}>Data do pagamento</label>
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} style={fieldStyle} />
                  </div>

                  <div style={{ background: '#f9fafb', borderRadius: '10px', padding: '14px', border: '1px solid #e5e7eb' }}>
                    <p style={{ fontSize: '12px', fontWeight: 600, color: '#374151', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Resumo</p>
                    {allPayments.filter(p => selectedIds.includes(p.id)).map(p => (
                      <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #f3f4f6', fontSize: '12px' }}>
                        <span style={{ color: '#374151' }}>{p.month}</span>
                        <span style={{ fontWeight: 600, color: '#14532d' }}>{formatCurrency(p.amount)}</span>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0 0', fontSize: '14px', fontWeight: 700 }}>
                      <span style={{ color: '#14532d' }}>Total a receber</span>
                      <span style={{ color: '#14532d' }}>{formatCurrency(totalSelected)}</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer botoes */}
        {!done && (
          <div style={{ padding: '16px 28px', borderTop: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', flexShrink: 0 }}>
            <button
              onClick={() => step === 1 ? onClose() : setStep(s => (s - 1) as 1|2|3)}
              style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontSize: '13px', cursor: 'pointer' }}
            >
              {step === 1 ? 'Cancelar' : 'Anterior'}
            </button>
            <button
              onClick={() => {
                if (step === 1 && selectedStudent) setStep(2)
                else if (step === 2 && selectedIds.length > 0) setStep(3)
                else if (step === 3) handleConfirm()
              }}
              disabled={(step === 1 && !selectedStudent) || (step === 2 && selectedIds.length === 0)}
              style={{
                padding: '10px 24px', borderRadius: '8px', border: 'none', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                background: ((step === 1 && !selectedStudent) || (step === 2 && selectedIds.length === 0)) ? '#86efac' : '#15803d',
                color: '#fff',
              }}
            >
              {step === 3 ? 'Confirmar pagamento' : 'Continuar'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}