'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Topbar } from '@/components/layout/topbar'
import { getStudentById, getPaymentsByStudent, payments } from '@/lib/mock-data'
import { formatDate, formatCurrency } from '@/lib/utils'
import { ArrowLeft, Phone, Mail, Calendar, FileText } from 'lucide-react'
import type { Payment } from '@/types'

const statusPayment: Record<string, { label: string; bg: string; color: string }> = {
  paid:    { label: 'Pago',      bg: '#dcfce7', color: '#166534' },
  pending: { label: 'Pendente',  bg: '#fef9c3', color: '#854d0e' },
  overdue: { label: 'Em atraso', bg: '#fee2e2', color: '#991b1b' },
}

export default function AlunoPage({ params }: { params: { id: string } }) {
  const router   = useRouter()
  const [tab, setTab] = useState<'info' | 'payments'>('info')

  const student      = getStudentById(params.id)
  const studentPayments = getPaymentsByStudent(params.id)

  if (!student) {
    return (
      <>
        <Topbar title="Aluno nao encontrado" />
        <main style={{ flex: 1, padding: '24px', background: '#f0fdf4' }}>
          <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
            <ArrowLeft size={16} /> Voltar
          </button>
        </main>
      </>
    )
  }

  const paidCount    = studentPayments.filter(p => p.status === 'paid').length
  const overdueCount = studentPayments.filter(p => p.status === 'overdue').length
  const totalPaid    = studentPayments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0)

  const tabStyle = (t: string) => ({
    padding: '8px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 500,
    cursor: 'pointer', border: 'none',
    background: tab === t ? '#15803d' : 'transparent',
    color: tab === t ? '#fff' : '#6b7280',
  })

  return (
    <>
      <Topbar title="Perfil do aluno" />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', marginBottom: '20px' }}>
          <ArrowLeft size={16} /> Voltar para Secretaria
        </button>

        {/* Header */}
        <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', border: '1px solid #bbf7d0', marginBottom: '16px', display: 'flex', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: student.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
            {student.photoInitials}
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', margin: '0 0 4px' }}>{student.name}</h2>
            <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 12px' }}>{student.className} — {student.docNumber}</p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ background: student.status === 'active' ? '#dcfce7' : '#fef9c3', color: student.status === 'active' ? '#166534' : '#854d0e', fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '99px' }}>
                {student.status === 'active' ? 'Activo' : student.status === 'transferred' ? 'Transferido' : 'Cancelado'}
              </span>
              <span style={{ background: '#f0fdf4', color: '#14532d', fontSize: '11px', padding: '3px 10px', borderRadius: '99px', border: '1px solid #bbf7d0' }}>
                Matriculado em {formatDate(student.enrolledAt)}
              </span>
            </div>
          </div>

          {/* Stats financeiros */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {[
              { label: 'Pagamentos',  value: String(paidCount),            color: '#16a34a', bg: '#dcfce7' },
              { label: 'Em atraso',   value: String(overdueCount),         color: '#dc2626', bg: '#fee2e2' },
              { label: 'Total pago',  value: formatCurrency(totalPaid),    color: '#14532d', bg: '#f0fdf4' },
            ].map(s => (
              <div key={s.label} style={{ background: s.bg, borderRadius: '10px', padding: '10px 16px', textAlign: 'center', border: '1px solid #e5e7eb' }}>
                <p style={{ fontSize: '10px', color: '#6b7280', margin: '0 0 2px', fontWeight: 500 }}>{s.label}</p>
                <p style={{ fontSize: '16px', fontWeight: 700, color: s.color, margin: 0 }}>{s.value}</p>
              </div>
            ))}
          </div>

          <button style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f0fdf4', color: '#14532d', fontSize: '12px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', alignSelf: 'flex-start' }}>
            <FileText size={14} /> Emitir declaracao
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', background: '#fff', padding: '4px', borderRadius: '10px', border: '1px solid #bbf7d0', width: 'fit-content' }}>
          <button style={tabStyle('info')}     onClick={() => setTab('info')}>Informacoes</button>
          <button style={tabStyle('payments')} onClick={() => setTab('payments')}>Pagamentos ({studentPayments.length})</button>
        </div>

        {/* Tab Info */}
        {tab === 'info' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', border: '1px solid #bbf7d0' }}>
              <h3 style={{ fontSize: '13px', fontWeight: 600, color: '#14532d', margin: '0 0 16px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Dados pessoais</h3>
              {[
                { label: 'Nome completo',      value: student.name },
                { label: 'Data de nascimento', value: formatDate(student.birthDate) },
                { label: 'Documento (BI)',      value: student.docNumber },
                { label: 'Turma actual',        value: student.className },
                { label: 'Data de matricula',   value: formatDate(student.enrolledAt) },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #f9fafb' }}>
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>{f.label}</span>
                  <span style={{ fontSize: '12px', fontWeight: 500, color: '#111827' }}>{f.value}</span>
                </div>
              ))}
            </div>
            <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', border: '1px solid #bbf7d0' }}>
              <h3 style={{ fontSize: '13px', fontWeight: 600, color: '#14532d', margin: '0 0 16px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Encarregado de educacao</h3>
              {[
                { icon: <Calendar size={13} />, label: 'Nome',       value: student.guardianName },
                { icon: <Calendar size={13} />, label: 'Parentesco', value: 'Encarregado' },
                { icon: <Phone size={13} />,    label: 'Telefone',   value: '+258 84 000 0000' },
                { icon: <Mail size={13} />,     label: 'Email',      value: 'encarregado@email.mz' },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #f9fafb', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', color: '#6b7280', display: 'flex', alignItems: 'center', gap: '6px' }}>{f.icon}{f.label}</span>
                  <span style={{ fontSize: '12px', fontWeight: 500, color: '#111827' }}>{f.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Pagamentos */}
        {tab === 'payments' && (
          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  {['Mes', 'Vencimento', 'Pagamento', 'Valor', 'Metodo', 'Estado'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {studentPayments.map((p: Payment, i: number) => {
                  const st = statusPayment[p.status]
                  return (
                    <tr key={p.id} style={{ borderBottom: i < studentPayments.length - 1 ? '1px solid #f9fafb' : 'none' }}>
                      <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 500 }}>{p.month}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{formatDate(p.dueDate)}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{p.paidAt ? formatDate(p.paidAt) : '—'}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: '#14532d' }}>{formatCurrency(p.amount)}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280', textTransform: 'capitalize' }}>{p.method || '—'}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ background: st.bg, color: st.color, fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px' }}>{st.label}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {studentPayments.length === 0 && (
              <div style={{ padding: '40px', textAlign: 'center', color: '#9ca3af', fontSize: '13px' }}>Sem pagamentos registados</div>
            )}
          </div>
        )}
      </main>
    </>
  )
}