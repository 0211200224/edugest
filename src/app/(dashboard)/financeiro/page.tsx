'use client'

import { useState } from 'react'
import { Topbar } from '@/components/layout/topbar'
import { payments, expenses, dashboardMetrics } from '@/lib/mock-data'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Search, CheckCircle } from 'lucide-react'

const statusStyle: Record<string, { label: string; bg: string; color: string }> = {
  paid:    { label: 'Pago',      bg: '#dcfce7', color: '#166534' },
  pending: { label: 'Pendente',  bg: '#fef9c3', color: '#854d0e' },
  overdue: { label: 'Em atraso', bg: '#fee2e2', color: '#991b1b' },
}

export default function FinanceiroPage() {
  const [tab, setTab]               = useState<'payments' | 'overdue' | 'expenses'>('payments')
  const [search, setSearch]         = useState('')
  const [filterStatus, setFilter]   = useState('all')
  const [showModal, setShowModal]   = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [paidIds, setPaidIds]       = useState<string[]>([])

  const allPayments = payments.map(p =>
    paidIds.includes(p.id) ? { ...p, status: 'paid' as const, paidAt: new Date().toISOString().split('T')[0] } : p
  )

  const filtered = allPayments.filter(p => {
    const matchSearch = p.studentName.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'all' || p.status === filterStatus
    return matchSearch && matchStatus
  })

  const overdue  = allPayments.filter(p => p.status === 'overdue')
  const totalIn  = allPayments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0)
  const totalOut = expenses.reduce((s, e) => s + e.amount, 0)
  const overdueAmt = overdue.reduce((s, p) => s + p.amount, 0)

  function handlePay(id: string) {
    setSelectedId(id)
    setShowModal(true)
  }

  function confirmPay() {
    if (selectedId) setPaidIds(prev => [...prev, selectedId])
    setShowModal(false)
    setSelectedId(null)
  }

  const tabStyle = (t: string) => ({
    padding: '8px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 500,
    cursor: 'pointer', border: 'none',
    background: tab === t ? '#15803d' : 'transparent',
    color: tab === t ? '#fff' : '#6b7280',
  })

  return (
    <>
      <Topbar title="Financeiro" />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        {/* Metricas */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
          {[
            { label: 'Recebido este mes',  value: formatCurrency(totalIn),                        color: '#16a34a', sub: `${Math.round(totalIn/dashboardMetrics.revenueTarget*100)}% da meta`, pct: Math.round(totalIn/dashboardMetrics.revenueTarget*100), barColor: '#16a34a' },
            { label: 'Em atraso',          value: formatCurrency(overdueAmt),                     color: '#dc2626', sub: `${overdue.length} alunos`,   pct: 20,  barColor: '#dc2626' },
            { label: 'Despesas do mes',    value: formatCurrency(totalOut),                       color: '#d97706', sub: `${expenses.length} registos`, pct: 35,  barColor: '#d97706' },
            { label: 'Saldo do mes',       value: formatCurrency(totalIn - totalOut),             color: '#14532d', sub: 'Entradas - saidas',           pct: 65,  barColor: '#15803d' },
          ].map(m => (
            <div key={m.label} style={{ background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #bbf7d0' }}>
              <p style={{ fontSize: '11px', fontWeight: 500, color: '#6b7280', margin: '0 0 6px' }}>{m.label}</p>
              <p style={{ fontSize: '18px', fontWeight: 700, color: m.color, margin: '0 0 4px', lineHeight: 1 }}>{m.value}</p>
              <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0 0 8px' }}>{m.sub}</p>
              <div style={{ height: '4px', background: '#f3f4f6', borderRadius: '99px' }}>
                <div style={{ height: '4px', borderRadius: '99px', background: m.barColor, width: `${Math.min(m.pct, 100)}%` }} />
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
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Pesquisar por aluno..."
                  style={{ width: '100%', padding: '8px 12px 8px 32px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
                />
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
                  {['Aluno', 'Turma', 'Mes', 'Vencimento', 'Pagamento', 'Valor', 'Estado', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(tab === 'overdue' ? overdue : filtered).map((p, i) => {
                  const st = statusStyle[p.status]
                  const list = tab === 'overdue' ? overdue : filtered
                  return (
                    <tr key={p.id} style={{ borderBottom: i < list.length - 1 ? '1px solid #f9fafb' : 'none' }}>
                      <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 500, color: '#111827' }}>{p.studentName}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{p.className}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#374151' }}>{p.month}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{formatDate(p.dueDate)}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{p.paidAt ? formatDate(p.paidAt) : '—'}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: '#14532d' }}>{formatCurrency(p.amount)}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ background: st.bg, color: st.color, fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px' }}>{st.label}</span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {p.status !== 'paid' && (
                          <button onClick={() => handlePay(p.id)} style={{ background: '#15803d', color: '#fff', border: 'none', borderRadius: '6px', padding: '5px 10px', fontSize: '11px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle size={12} /> Registar
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab Despesas */}
        {tab === 'expenses' && (
          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  {['Categoria', 'Descricao', 'Data', 'Valor'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {expenses.map((e, i) => (
                  <tr key={e.id} style={{ borderBottom: i < expenses.length - 1 ? '1px solid #f9fafb' : 'none' }}>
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
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '400px', padding: '32px', margin: '16px', boxSizing: 'border-box' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#14532d', margin: '0 0 20px' }}>Registar pagamento</h2>
            {[
              { label: 'Valor recebido (Kz)', type: 'number', placeholder: '4500', defaultValue: '4500' },
              { label: 'Data do pagamento', type: 'date', placeholder: '', defaultValue: new Date().toISOString().split('T')[0] },
            ].map(f => (
              <div key={f.label} style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>{f.label}</label>
                <input type={f.type} placeholder={f.placeholder} defaultValue={f.defaultValue}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }} />
              </div>
            ))}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>Metodo de pagamento</label>
              <select style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box', color: '#374151' }}>
                <option value="cash">Dinheiro</option>
                <option value="transfer">Transferencia bancaria</option>
                <option value="check">Cheque</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontSize: '13px', cursor: 'pointer' }}>
                Cancelar
              </button>
              <button onClick={confirmPay} style={{ flex: 1, padding: '10px', borderRadius: '8px', background: '#15803d', color: '#fff', border: 'none', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}