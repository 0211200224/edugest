'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Topbar } from '@/components/layout/topbar'
import { students } from '@/lib/mock-data'
import { formatDate } from '@/lib/utils'
import { Search, Eye } from 'lucide-react'

const statusLabel: Record<string, { label: string; bg: string; color: string }> = {
  active:      { label: 'Activo',      bg: '#dcfce7', color: '#166534' },
  transferred: { label: 'Transferido', bg: '#fef9c3', color: '#854d0e' },
  cancelled:   { label: 'Cancelado',   bg: '#fee2e2', color: '#991b1b' },
}

export default function SecretariaPage() {
  const router = useRouter()
  const [search, setSearch]           = useState('')
  const [filterClass, setFilterClass] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [showModal, setShowModal]     = useState(false)

  const classes = Array.from(new Set(students.map(s => s.className))).sort()

  const filtered = students.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.docNumber.toLowerCase().includes(search.toLowerCase())
    const matchClass  = filterClass  === 'all' || s.className === filterClass
    const matchStatus = filterStatus === 'all' || s.status    === filterStatus
    return matchSearch && matchClass && matchStatus
  })

  return (
    <>
      <Topbar title="Secretaria" action={{ label: '+ Nova matricula', onClick: () => setShowModal(true) }} />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
          {[
            { label: 'Total de alunos', value: students.length, color: '#14532d' },
            { label: 'Activos',         value: students.filter(s => s.status === 'active').length,      color: '#16a34a' },
            { label: 'Transferidos',    value: students.filter(s => s.status === 'transferred').length, color: '#d97706' },
            { label: 'Turmas',          value: classes.length,  color: '#14532d' },
          ].map(m => (
            <div key={m.label} style={{ background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #bbf7d0' }}>
              <p style={{ fontSize: '11px', fontWeight: 500, color: '#6b7280', margin: '0 0 6px' }}>{m.label}</p>
              <p style={{ fontSize: '28px', fontWeight: 700, color: m.color, margin: 0, lineHeight: 1 }}>{m.value}</p>
            </div>
          ))}
        </div>

        {/* Tabela */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
          <div style={{ padding: '16px', borderBottom: '1px solid #f0fdf4', display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search size={14} color="#9ca3af" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Pesquisar por nome ou documento..."
                style={{ width: '100%', padding: '8px 12px 8px 32px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
            <select value={filterClass} onChange={e => setFilterClass(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', color: '#374151' }}>
              <option value="all">Todas as turmas</option>
              {classes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', color: '#374151' }}>
              <option value="all">Todos os estados</option>
              <option value="active">Activo</option>
              <option value="transferred">Transferido</option>
              <option value="cancelled">Cancelado</option>
            </select>
            <span style={{ fontSize: '12px', color: '#9ca3af', whiteSpace: 'nowrap' }}>{filtered.length} alunos</span>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                {['Aluno', 'Documento', 'Turma', 'Responsavel', 'Matricula', 'Estado', ''].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => {
                const st = statusLabel[s.status]
                return (
                  <tr key={s.id}
                    onClick={() => router.push(`/secretaria/${s.id}`)}
                    style={{ borderBottom: i < filtered.length - 1 ? '1px solid #f9fafb' : 'none', cursor: 'pointer' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: s.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 600, color: '#fff', flexShrink: 0 }}>
                          {s.photoInitials}
                        </div>
                        <span style={{ fontSize: '13px', fontWeight: 500, color: '#111827' }}>{s.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280', fontFamily: 'monospace' }}>{s.docNumber}</td>
                    <td style={{ padding: '12px 16px', fontSize: '12px', color: '#374151' }}>{s.className}</td>
                    <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{s.guardianName}</td>
                    <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{formatDate(s.enrolledAt)}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ background: st.bg, color: st.color, fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px' }}>{st.label}</span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button onClick={e => { e.stopPropagation(); router.push(`/secretaria/${s.id}`) }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}>
                        <Eye size={14} /> Ver
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={{ padding: '40px', textAlign: 'center', color: '#9ca3af', fontSize: '13px' }}>Nenhum aluno encontrado</div>
          )}
        </div>
      </main>

      {showModal && <MatriculaModal onClose={() => setShowModal(false)} />}
    </>
  )
}

function MatriculaModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(1)
  const [done, setDone] = useState(false)

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
      <div style={{ background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '520px', padding: '32px', margin: '16px', boxSizing: 'border-box' }}>
        {done ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ width: '56px', height: '56px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '24px', color: '#16a34a', fontWeight: 700 }}>✓</div>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#14532d', margin: '0 0 8px' }}>Matricula registada!</h2>
            <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 24px' }}>O aluno foi matriculado e as mensalidades foram geradas automaticamente.</p>
            <button onClick={onClose} style={{ padding: '10px 24px', background: '#15803d', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Fechar</button>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '28px' }}>
              {[1, 2, 3].map(n => (
                <div key={n} style={{ display: 'flex', alignItems: 'center', flex: n < 3 ? 1 : 'none' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: step >= n ? '#15803d' : '#f3f4f6', color: step >= n ? '#fff' : '#9ca3af', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 600, flexShrink: 0 }}>{n}</div>
                  <span style={{ fontSize: '11px', color: step === n ? '#14532d' : '#9ca3af', fontWeight: step === n ? 600 : 400, margin: '0 8px' }}>
                    {n === 1 ? 'Dados pessoais' : n === 2 ? 'Turma' : 'Responsavel'}
                  </span>
                  {n < 3 && <div style={{ flex: 1, height: '1px', background: step > n ? '#15803d' : '#e5e7eb' }} />}
                </div>
              ))}
            </div>

            {step === 1 && (
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#14532d', margin: '0 0 20px' }}>Dados pessoais do aluno</h3>
                {[
                  { label: 'Nome completo', placeholder: 'Ex: Maria da Silva', type: 'text' },
                  { label: 'Data de nascimento', placeholder: '', type: 'date' },
                  { label: 'Numero do documento', placeholder: 'Ex: 012345678LA', type: 'text' },
                ].map(f => (
                  <div key={f.label} style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>{f.label}</label>
                    <input type={f.type} placeholder={f.placeholder} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }} />
                  </div>
                ))}
              </div>
            )}

            {step === 2 && (
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#14532d', margin: '0 0 20px' }}>Seleccionar turma</h3>
                {[
                  { name: '10a Classe A', enrolled: 38, capacity: 40 },
                  { name: '10a Classe B', enrolled: 35, capacity: 40 },
                  { name: '11a Classe A', enrolled: 32, capacity: 40 },
                  { name: '11a Classe B', enrolled: 29, capacity: 40 },
                  { name: '12a Classe A', enrolled: 25, capacity: 40 },
                ].map(c => {
                  const pct = Math.round((c.enrolled / c.capacity) * 100)
                  const full = c.enrolled >= c.capacity
                  return (
                    <div key={c.name} style={{ padding: '12px 16px', borderRadius: '8px', marginBottom: '8px', border: `1px solid ${full ? '#fecaca' : '#bbf7d0'}`, background: full ? '#fef2f2' : '#f9fafb', cursor: full ? 'not-allowed' : 'pointer', opacity: full ? 0.6 : 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 500 }}>{c.name}</span>
                        <span style={{ fontSize: '12px', color: full ? '#dc2626' : '#16a34a', fontWeight: 600 }}>{full ? 'Lotada' : `${c.enrolled}/${c.capacity}`}</span>
                      </div>
                      <div style={{ height: '4px', background: '#e5e7eb', borderRadius: '99px' }}>
                        <div style={{ height: '4px', borderRadius: '99px', background: full ? '#ef4444' : '#16a34a', width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {step === 3 && (
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#14532d', margin: '0 0 20px' }}>Dados do responsavel</h3>
                {[
                  { label: 'Nome do responsavel', placeholder: 'Ex: Joao da Silva', type: 'text' },
                  { label: 'Telefone', placeholder: 'Ex: +244 923 000 000', type: 'tel' },
                  { label: 'Email (opcional)', placeholder: 'Ex: joao@email.com', type: 'email' },
                  { label: 'Parentesco', placeholder: 'Ex: Pai, Mae, Tutor', type: 'text' },
                ].map(f => (
                  <div key={f.label} style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>{f.label}</label>
                    <input type={f.type} placeholder={f.placeholder} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }} />
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #f3f4f6' }}>
              <button onClick={() => step === 1 ? onClose() : setStep(s => s - 1)}
                style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontSize: '13px', cursor: 'pointer' }}>
                {step === 1 ? 'Cancelar' : 'Anterior'}
              </button>
              <button onClick={() => step < 3 ? setStep(s => s + 1) : setDone(true)}
                style={{ padding: '10px 24px', borderRadius: '8px', background: '#15803d', color: '#fff', border: 'none', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                {step < 3 ? 'Continuar' : 'Confirmar matricula'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}