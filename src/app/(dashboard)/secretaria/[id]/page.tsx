'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Topbar } from '@/components/layout/topbar'
import { useAluno, useFaturasByAluno } from '@/lib/queries/hooks'
import { formatDate, formatCurrency } from '@/lib/utils'
import { ArrowLeft, Phone, Mail, Calendar, FileText, User, CreditCard, ShieldCheck, MapPin, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const statusPayment: Record<string, { label: string; bg: string; color: string }> = {
  'Pago':      { label: 'Pago',      bg: '#dcfce7', color: '#166534' },
  'Pendente':  { label: 'Pendente',  bg: '#fef9c3', color: '#854d0e' },
  'Em Atraso': { label: 'Em atraso', bg: '#fee2e2', color: '#991b1b' },
}

export default function AlunoPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [tab, setTab] = useState<'info' | 'payments'>('info')

  const { data: student, isLoading: loadingStudent } = useAluno(params.id)
  const { data: faturas, isLoading: loadingFaturas } = useFaturasByAluno(params.id)

  if (loadingStudent) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0fdf4' }}>
        <Loader2 className="animate-spin" size={32} color="#15803d" />
      </div>
    )
  }

  if (!student) {
    return (
      <>
        <Topbar title="Aluno não encontrado" />
        <main style={{ flex: 1, padding: '24px', background: '#f0fdf4', textAlign: 'center' }}>
          <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', margin: '0 auto' }}>
            <ArrowLeft size={16} /> Voltar
          </button>
          <p style={{ marginTop: '20px', color: '#6b7280' }}>O registo solicitado não foi localizado.</p>
        </main>
      </>
    )
  }

  const paidFaturas = faturas?.filter(f => f.status === 'Pago') ?? []
  const overdueFaturas = faturas?.filter(f => f.status === 'Em Atraso') ?? []
  const totalPaid = paidFaturas.reduce((acc, f) => acc + f.valor, 0)

  const tabStyle = (t: string) => ({
    padding: '10px 24px', borderRadius: '12px', fontSize: '13px', fontWeight: 700,
    cursor: 'pointer', border: 'none', transition: 'all 0.2s',
    background: tab === t ? '#15803d' : 'transparent',
    color: tab === t ? '#fff' : '#6b7280',
  })

  return (
    <>
      <Topbar title="Perfil do Estudante" />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        <motion.button 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => router.back()} 
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 600, marginBottom: '24px' }}
        >
          <ArrowLeft size={18} /> Voltar para Listagem
        </motion.button>

        {/* Header Profile Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ background: '#fff', borderRadius: '24px', padding: '32px', border: '1px solid #bbf7d0', marginBottom: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', display: 'flex', gap: '32px', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <div style={{ width: '100px', height: '100px', borderRadius: '24px', background: '#15803d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 800, color: '#fff', boxShadow: '0 10px 15px -3px rgba(21,128,61,0.2)' }}>
            {student.nome[0]}
          </div>
          <div style={{ flex: 1, minWidth: '300px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#111827', margin: 0 }}>{student.nome}</h2>
              <span style={{ background: student.activo ? '#dcfce7' : '#fee2e2', color: student.activo ? '#166534' : '#991b1b', fontSize: '11px', fontWeight: 800, padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase' }}>
                {student.activo ? 'Activo' : 'Inactivo'}
              </span>
            </div>
            <p style={{ fontSize: '15px', color: '#6b7280', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={16} color="#16a34a" /> {student.matricula_activa?.turma?.nome ?? 'Sem Turma'} • {student.matricula_activa?.turma?.classe?.nome ?? 'N/A'}
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ padding: '8px 16px', borderRadius: '12px', background: '#f9fafb', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CreditCard size={14} color="#6b7280" />
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#374151' }}>{student.doc_numero}</span>
              </div>
              <button style={{ padding: '8px 16px', borderRadius: '12px', border: '1px solid #bbf7d0', background: '#f0fdf4', color: '#14532d', fontSize: '13px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={14} /> Emitir Declaração
              </button>
            </div>
          </div>

          {/* Stats Financeiros Rápidos */}
          <div style={{ display: 'flex', gap: '16px' }}>
            {[
              { label: 'Pago', value: formatCurrency(totalPaid), color: '#16a34a', bg: '#dcfce7' },
              { label: 'Atraso', value: formatCurrency(overdueFaturas.reduce((a,f) => a+f.valor, 0)), color: '#dc2626', bg: '#fee2e2' },
            ].map(s => (
              <div key={s.label} style={{ background: s.bg, borderRadius: '16px', padding: '16px 20px', minWidth: '120px', border: '1px solid rgba(0,0,0,0.05)' }}>
                <p style={{ fontSize: '11px', color: '#6b7280', margin: '0 0 4px', fontWeight: 700, textTransform: 'uppercase' }}>{s.label}</p>
                <p style={{ fontSize: '18px', fontWeight: 800, color: s.color, margin: 0 }}>{s.value}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Tabs Navigation */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', background: '#fff', padding: '6px', borderRadius: '16px', border: '1px solid #bbf7d0', width: 'fit-content' }}>
          <button style={tabStyle('info')} onClick={() => setTab('info')}>Dados do Aluno</button>
          <button style={tabStyle('payments')} onClick={() => setTab('payments')}>Histórico Financeiro ({faturas?.length ?? 0})</button>
        </div>

        <AnimatePresence mode="wait">
          {tab === 'info' ? (
            <motion.div 
              key="info"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}
            >
              <div style={{ background: '#fff', borderRadius: '24px', padding: '32px', border: '1px solid #bbf7d0' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#14532d', margin: '0 0 24px', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <User size={18} /> Dados Biográficos
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <InfoRow label="Nome Completo" value={student.nome} />
                  <InfoRow label="Data de Nascimento" value={formatDate(student.data_nascimento)} />
                  <InfoRow label="Género" value={student.genero === 'M' ? 'Masculino' : 'Feminino'} />
                  <InfoRow label="Nº de Documento" value={student.doc_numero} />
                  <InfoRow label="Endereço" value={student.endereco || 'Não informado'} icon={<MapPin size={14} />} />
                </div>
              </div>

              <div style={{ background: '#fff', borderRadius: '24px', padding: '32px', border: '1px solid #bbf7d0' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#14532d', margin: '0 0 24px', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={18} /> Encarregado de Educação
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <InfoRow label="Responsável" value={student.enc_nome} />
                  <InfoRow label="Parentesco" value={student.enc_parentesco} />
                  <InfoRow label="Contacto Principal" value={student.enc_telefone} icon={<Phone size={14} />} />
                  <InfoRow label="Email" value={student.enc_email || 'Não informado'} icon={<Mail size={14} />} />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="payments"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              style={{ background: '#fff', borderRadius: '24px', border: '1px solid #bbf7d0', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
            >
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9fafb' }}>
                    {['Descrição / Mês', 'Vencimento', 'Pagamento', 'Valor', 'Estado'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '16px 24px', fontSize: '11px', fontWeight: 800, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {faturas?.map((f, i) => {
                    const st = statusPayment[f.status] || { label: f.status, bg: '#f3f4f6', color: '#374151' }
                    return (
                      <tr key={f.id} style={{ borderBottom: i < (faturas?.length ?? 0) - 1 ? '1px solid #f9fafb' : 'none' }}>
                        <td style={{ padding: '18px 24px' }}>
                          <p style={{ fontSize: '14px', fontWeight: 700, color: '#111827', margin: 0 }}>{f.tipo}</p>
                          <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Referente a {f.mes}</p>
                        </td>
                        <td style={{ padding: '18px 24px', fontSize: '13px', color: '#6b7280' }}>{formatDate(f.data_vencimento)}</td>
                        <td style={{ padding: '18px 24px', fontSize: '13px', color: '#6b7280' }}>{f.data_pagamento ? formatDate(f.data_pagamento) : '—'}</td>
                        <td style={{ padding: '18px 24px', fontSize: '14px', fontWeight: 800, color: '#14532d' }}>{formatCurrency(f.valor)}</td>
                        <td style={{ padding: '18px 24px' }}>
                          <span style={{ background: st.bg, color: st.color, fontSize: '10px', fontWeight: 800, padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase' }}>{st.label}</span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {(!faturas || faturas.length === 0) && (
                <div style={{ padding: '80px', textAlign: 'center', color: '#9ca3af' }}>
                  <CreditCard size={48} style={{ margin: '0 auto 16px', opacity: 0.2 }} />
                  <p style={{ fontSize: '14px', fontWeight: 500 }}>Nenhuma factura ou pagamento registado.</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </>
  )
}

function InfoRow({ label, value, icon }: { label: string, value: string, icon?: any }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f9fafb' }}>
      <span style={{ fontSize: '13px', color: '#6b7280', display: 'flex', alignItems: 'center', gap: '8px' }}>
        {icon} {label}
      </span>
      <span style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>{value}</span>
    </div>
  )
}
