'use client'

import { useState } from 'react'
import { Topbar } from '@/components/layout/topbar'
import { employees, salaryLevels } from '@/lib/mock-data'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Search, Plus, Eye, UserCheck, UserX } from 'lucide-react'
import type { Employee } from '@/types'

export default function RHPage() {
  const [tab, setTab]             = useState<'employees' | 'salary' | 'payroll'>('employees')
  const [search, setSearch]       = useState('')
  const [filterRole, setRole]     = useState('all')
  const [filterStatus, setStatus] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [showPayroll, setShowPayroll] = useState(false)
  const [payrollDone, setPayrollDone] = useState(false)

  const roles = Array.from(new Set(employees.map(e => e.role))).sort()

  const filtered = employees.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase())
    const matchRole   = filterRole   === 'all' || e.role === filterRole
    const matchStatus = filterStatus === 'all' || (filterStatus === 'active' ? e.isActive : !e.isActive)
    return matchSearch && matchRole && matchStatus
  })

  const totalSalaries = employees.filter(e => e.isActive).reduce((s, e) => s + e.salaryAmount, 0)

  const tabStyle = (t: string) => ({
    padding: '8px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 500,
    cursor: 'pointer', border: 'none',
    background: tab === t ? '#15803d' : 'transparent',
    color: tab === t ? '#fff' : '#6b7280',
  })

  return (
    <>
      <Topbar title="Recursos Humanos" action={{ label: '+ Novo funcionario', onClick: () => setShowModal(true) }} />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
          {[
            { label: 'Total funcionarios', value: employees.length,                                color: '#14532d' },
            { label: 'Activos',            value: employees.filter(e => e.isActive).length,        color: '#16a34a' },
            { label: 'Inactivos',          value: employees.filter(e => !e.isActive).length,       color: '#d97706' },
            { label: 'Folha salarial',     value: formatCurrency(totalSalaries),                   color: '#14532d' },
          ].map(m => (
            <div key={m.label} style={{ background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #bbf7d0' }}>
              <p style={{ fontSize: '11px', fontWeight: 500, color: '#6b7280', margin: '0 0 6px' }}>{m.label}</p>
              <p style={{ fontSize: m.label === 'Folha salarial' ? '16px' : '28px', fontWeight: 700, color: m.color, margin: 0, lineHeight: 1 }}>{m.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', background: '#fff', padding: '4px', borderRadius: '10px', border: '1px solid #bbf7d0', width: 'fit-content' }}>
          <button style={tabStyle('employees')} onClick={() => setTab('employees')}>Funcionarios</button>
          <button style={tabStyle('salary')}    onClick={() => setTab('salary')}>Niveis salariais</button>
          <button style={tabStyle('payroll')}   onClick={() => setTab('payroll')}>Folha salarial</button>
        </div>

        {/* Tab Funcionarios */}
        {tab === 'employees' && (
          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #f0fdf4', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
                <Search size={14} color="#9ca3af" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar funcionario..."
                  style={{ width: '100%', padding: '8px 12px 8px 32px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }} />
              </div>
              <select value={filterRole} onChange={e => setRole(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', color: '#374151' }}>
                <option value="all">Todas as funcoes</option>
                {roles.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              <select value={filterStatus} onChange={e => setStatus(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', color: '#374151' }}>
                <option value="all">Todos</option>
                <option value="active">Activos</option>
                <option value="inactive">Inactivos</option>
              </select>
              <span style={{ fontSize: '12px', color: '#9ca3af', whiteSpace: 'nowrap' }}>{filtered.length} funcionarios</span>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  {['Funcionario', 'Funcao', 'Nivel salarial', 'Salario', 'Admissao', 'Estado', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((e: Employee, i: number) => (
                  <tr key={e.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid #f9fafb' : 'none' }}
                    onMouseEnter={ev => (ev.currentTarget.style.background = '#f9fafb')}
                    onMouseLeave={ev => (ev.currentTarget.style.background = 'transparent')}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: e.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                          {e.avatarInitials}
                        </div>
                        <span style={{ fontSize: '13px', fontWeight: 500, color: '#111827' }}>{e.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '12px', color: '#374151' }}>{e.role}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ background: '#f0fdf4', color: '#14532d', fontSize: '11px', fontWeight: 500, padding: '3px 8px', borderRadius: '99px', border: '1px solid #bbf7d0' }}>
                        {e.salaryLevelName}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: '#14532d' }}>{formatCurrency(e.salaryAmount)}</td>
                    <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{formatDate(e.hiredAt)}</td>
                    <td style={{ padding: '12px 16px' }}>
                      {e.isActive ? (
                        <span style={{ background: '#dcfce7', color: '#166534', fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <UserCheck size={10} /> Activo
                        </span>
                      ) : (
                        <span style={{ background: '#f3f4f6', color: '#6b7280', fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <UserX size={10} /> Inactivo
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}>
                        <Eye size={14} /> Ver
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab Niveis salariais */}
        {tab === 'salary' && (
          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p style={{ fontSize: '13px', fontWeight: 600, color: '#14532d', margin: 0 }}>Tabela salarial configuravel</p>
              <button style={{ padding: '7px 14px', borderRadius: '8px', background: '#15803d', color: '#fff', border: 'none', fontSize: '12px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Plus size={13} /> Novo nivel
              </button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  {['Nivel', 'Descricao', 'Salario mensal (MT)', 'Funcionarios neste nivel', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {salaryLevels.map((sl, i) => {
                  const count = employees.filter(e => e.salaryLevelId === sl.id && e.isActive).length
                  return (
                    <tr key={sl.id} style={{ borderBottom: i < salaryLevels.length - 1 ? '1px solid #f9fafb' : 'none' }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ background: '#f0fdf4', color: '#14532d', fontSize: '12px', fontWeight: 600, padding: '4px 10px', borderRadius: '99px', border: '1px solid #bbf7d0' }}>
                          Nivel {i + 1}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', fontSize: '13px', fontWeight: 500, color: '#111827' }}>{sl.name}</td>
                      <td style={{ padding: '14px 16px', fontSize: '14px', fontWeight: 700, color: '#14532d' }}>{formatCurrency(sl.amount)}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '13px', fontWeight: 600, color: count > 0 ? '#16a34a' : '#9ca3af' }}>{count}</span>
                          <span style={{ fontSize: '12px', color: '#9ca3af' }}>funcionario{count !== 1 ? 's' : ''}</span>
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <button style={{ background: 'none', border: '1px solid #d1d5db', borderRadius: '6px', padding: '4px 10px', fontSize: '11px', color: '#374151', cursor: 'pointer' }}>
                          Editar
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <div style={{ padding: '16px', borderTop: '1px solid #f0fdf4', display: 'flex', justifyContent: 'flex-end' }}>
              <span style={{ fontSize: '13px', color: '#6b7280' }}>
                Total folha mensal: <strong style={{ color: '#14532d' }}>{formatCurrency(totalSalaries)}</strong>
              </span>
            </div>
          </div>
        )}

        {/* Tab Folha salarial */}
        {tab === 'payroll' && (
          <div>
            <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden', marginBottom: '16px' }}>
              <div style={{ padding: '16px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: '#14532d', margin: '0 0 2px' }}>Folha salarial — Marco 2026</p>
                  <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>{employees.filter(e => e.isActive).length} funcionarios activos</p>
                </div>
                <button
                  onClick={() => setShowPayroll(true)}
                  style={{ padding: '9px 18px', borderRadius: '8px', background: payrollDone ? '#dcfce7' : '#15803d', color: payrollDone ? '#166534' : '#fff', border: payrollDone ? '1px solid #bbf7d0' : 'none', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                  {payrollDone ? 'Processada' : 'Processar folha salarial'}
                </button>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9fafb' }}>
                    {['Funcionario', 'Funcao', 'Nivel', 'Salario base (MT)', 'Estado'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {employees.filter(e => e.isActive).map((e: Employee, i: number) => (
                    <tr key={e.id} style={{ borderBottom: i < employees.filter(x => x.isActive).length - 1 ? '1px solid #f9fafb' : 'none' }}>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: e.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                            {e.avatarInitials}
                          </div>
                          <span style={{ fontSize: '13px', fontWeight: 500 }}>{e.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#374151' }}>{e.role}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{e.salaryLevelName}</td>
                      <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 600, color: '#14532d' }}>{formatCurrency(e.salaryAmount)}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ background: payrollDone ? '#dcfce7' : '#fef9c3', color: payrollDone ? '#166534' : '#854d0e', fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px' }}>
                          {payrollDone ? 'Pago' : 'Pendente'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ padding: '16px', borderTop: '1px solid #f0fdf4', display: 'flex', justifyContent: 'flex-end', gap: '24px' }}>
                <span style={{ fontSize: '13px', color: '#6b7280' }}>
                  Total: <strong style={{ color: '#14532d', fontSize: '15px' }}>{formatCurrency(totalSalaries)}</strong>
                </span>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modal novo funcionario */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '480px', padding: '32px', margin: '16px', boxSizing: 'border-box' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#14532d', margin: '0 0 24px' }}>Novo funcionario</h2>
            {[
              { label: 'Nome completo', type: 'text', placeholder: 'Ex: Joao da Silva' },
              { label: 'Funcao / Cargo', type: 'text', placeholder: 'Ex: Professor, Administrativo' },
              { label: 'Data de admissao', type: 'date', placeholder: '' },
            ].map(f => (
              <div key={f.label} style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>{f.label}</label>
                <input type={f.type} placeholder={f.placeholder}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }} />
              </div>
            ))}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>Nivel salarial</label>
              <select style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box', color: '#374151' }}>
                {salaryLevels.map(sl => (
                  <option key={sl.id} value={sl.id}>{sl.name} — {formatCurrency(sl.amount)}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontSize: '13px', cursor: 'pointer' }}>Cancelar</button>
              <button onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', background: '#15803d', color: '#fff', border: 'none', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Guardar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal processar folha */}
      {showPayroll && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '400px', padding: '32px', margin: '16px', boxSizing: 'border-box', textAlign: 'center' }}>
            <div style={{ width: '56px', height: '56px', background: '#f0fdf4', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '24px' }}>💰</div>
            <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#14532d', margin: '0 0 8px' }}>Processar folha salarial</h2>
            <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 8px' }}>Marco 2026 — {employees.filter(e => e.isActive).length} funcionarios</p>
            <p style={{ fontSize: '18px', fontWeight: 700, color: '#14532d', margin: '0 0 24px' }}>{formatCurrency(totalSalaries)}</p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => setShowPayroll(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontSize: '13px', cursor: 'pointer' }}>Cancelar</button>
              <button onClick={() => { setPayrollDone(true); setShowPayroll(false) }} style={{ flex: 1, padding: '10px', borderRadius: '8px', background: '#15803d', color: '#fff', border: 'none', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Confirmar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}