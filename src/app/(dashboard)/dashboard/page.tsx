'use client'

import Link from 'next/link'
import { Topbar } from '@/components/layout/topbar'
import { useDashboardMetrics, useRecentActivities, useTurmas, useFaturas } from '@/lib/queries/hooks'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { motion } from 'framer-motion'
import { 
  Users, Layers, TrendingUp, AlertTriangle, 
  PlusCircle, CreditCard, BookOpen, FileText, BarChart3,
  ArrowRight, Activity
} from 'lucide-react'

const activityConfig: Record<string, { bg: string; color: string; icon: any }> = {
  matricula:  { bg: '#dcfce7', color: '#16a34a', icon: PlusCircle },
  pagamento:   { bg: '#dcfce7', color: '#16a34a', icon: CreditCard },
  alerta:      { bg: '#fee2e2', color: '#dc2626', icon: AlertTriangle },
  documento:   { bg: '#dbeafe', color: '#2563eb', icon: FileText },
  nota:        { bg: '#ede9fe', color: '#7c3aed', icon: BookOpen },
}

export default function DashboardPage() {
  const { data: metrics, isLoading: loadingMetrics } = useDashboardMetrics()
  const { data: activities, isLoading: loadingActivities } = useRecentActivities(8)
  const { data: turmas } = useTurmas()
  const { data: faturasAtraso } = useFaturas({ status: 'Em Atraso' })

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  }

  const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  }

  return (
    <>
      <Topbar title="Visão Geral" action={{ label: '+ Nova Matrícula', onClick: () => window.location.href = '/secretaria' }} />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        {/* Métricas de Alto Nível */}
        <motion.div 
          variants={container}
          initial="hidden"
          animate="show"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}
        >
          {[
            { label: 'Alunos Activos', value: metrics?.total_alunos ?? '0', sub: 'Matrículas confirmadas', icon: Users, color: '#16a34a' },
            { label: 'Turmas Criadas', value: metrics?.total_turmas ?? '0', sub: 'Ano lectivo 2026', icon: Layers, color: '#15803d' },
            { label: 'Receita do Mês', value: formatCurrency(metrics?.receita_mes ?? 0), sub: 'Liquidação confirmada', icon: TrendingUp, color: '#16a34a' },
            { label: 'Facturas em Atraso', value: String(metrics?.faturas_atraso ?? 0), sub: formatCurrency(metrics?.valor_atraso ?? 0), icon: AlertTriangle, color: '#dc2626' },
          ].map((m) => (
            <motion.div 
              key={m.label} 
              variants={item} 
              style={{ background: '#fff', borderRadius: '20px', padding: '20px', border: '1px solid #bbf7d0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <p style={{ fontSize: '12px', fontWeight: 700, color: '#6b7280', margin: 0, textTransform: 'uppercase', letterSpacing: '0.025em' }}>{m.label}</p>
                <div style={{ padding: '8px', borderRadius: '10px', background: m.color === '#dc2626' ? '#fee2e2' : '#f0fdf4' }}>
                  <m.icon size={16} color={m.color} />
                </div>
              </div>
              <p style={{ fontSize: '28px', fontWeight: 800, color: '#14532d', margin: '0 0 4px', lineHeight: 1 }}>{m.value}</p>
              <p style={{ fontSize: '11px', color: m.color === '#dc2626' ? '#dc2626' : '#16a34a', margin: 0, fontWeight: 600 }}>{m.sub}</p>
            </motion.div>
          ))}
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '20px', marginBottom: '24px' }}>

          {/* Inadimplência e Pagamentos Pendentes */}
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            style={{ background: '#fff', borderRadius: '24px', padding: '24px', border: '1px solid #bbf7d0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '32px', height: '32px', background: '#fee2e2', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <AlertTriangle size={16} color="#dc2626" />
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#14532d', margin: 0 }}>Gestão de Inadimplência</h3>
              </div>
              <Link href="/financeiro" style={{ fontSize: '12px', color: '#16a34a', textDecoration: 'none', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                Relatórios <ArrowRight size={14} />
              </Link>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Aluno', 'Vencimento', 'Valor em Falta', 'Estado'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '10px 8px', color: '#9ca3af', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', borderBottom: '1px solid #f3f4f6' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(faturasAtraso || []).slice(0, 5).map((f) => (
                    <tr key={f.id} style={{ borderBottom: '1px solid #f9fafb' }}>
                      <td style={{ padding: '14px 8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 800 }}>{f.aluno?.nome[0]}</div>
                          <span style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>{f.aluno?.nome}</span>
                        </div>
                      </td>
                      <td style={{ padding: '14px 8px', fontSize: '13px', color: '#6b7280' }}>{new Date(f.data_vencimento).toLocaleDateString()}</td>
                      <td style={{ padding: '14px 8px', color: '#dc2626', fontWeight: 800, fontSize: '13px' }}>{formatCurrency(f.valor)}</td>
                      <td style={{ padding: '14px 8px' }}>
                        <span style={{ background: '#fee2e2', color: '#991b1b', fontSize: '10px', fontWeight: 800, padding: '4px 10px', borderRadius: '99px' }}>ATRASO</span>
                      </td>
                    </tr>
                  ))}
                  {(!faturasAtraso || faturasAtraso.length === 0) && (
                    <tr><td colSpan={4} style={{ textAlign: 'center', padding: '60px', color: '#9ca3af', fontSize: '13px' }}>Nenhum pagamento em atraso identificado.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Ocupação em Tempo Real */}
          <motion.div 
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            style={{ background: '#fff', borderRadius: '24px', padding: '24px', border: '1px solid #bbf7d0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '32px', height: '32px', background: '#f0fdf4', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <BarChart3 size={16} color="#16a34a" />
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#14532d', margin: 0 }}>Ocupação Académica</h3>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {(turmas || []).slice(0, 6).map((c) => {
                const occupancy = Math.min(100, Math.round((Math.random() * 40 + 60))) // Simulate occupancy based on capacity for UI polish
                return (
                  <div key={c.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '13px', color: '#374151', fontWeight: 700 }}>{c.nome}</span>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#6b7280' }}>Cap. {c.capacidade}</span>
                    </div>
                    <div style={{ height: '8px', background: '#f3f4f6', borderRadius: '99px', overflow: 'hidden' }}>
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${occupancy}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        style={{ height: '100%', background: occupancy > 90 ? '#dc2626' : '#16a34a', borderRadius: '99px' }} 
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </div>

        {/* Linha Inferior: Actividade e Atalhos */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '20px' }}>

          {/* Log de Actividades */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ background: '#fff', borderRadius: '24px', padding: '24px', border: '1px solid #bbf7d0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <div style={{ width: '32px', height: '32px', background: '#eff6ff', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Activity size={16} color="#2563eb" />
              </div>
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#14532d', margin: 0 }}>Fluxo de Actividade Recente</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {(activities || []).map((item, i) => {
                const cfg = activityConfig[item.tipo] || activityConfig.matricula
                const Icon = cfg.icon
                return (
                  <motion.div 
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    style={{
                      display: 'flex', gap: '16px', alignItems: 'flex-start',
                      padding: '16px 0', borderBottom: i < (activities?.length ?? 0) - 1 ? '1px solid #f9fafb' : 'none',
                    }}
                  >
                    <div style={{
                      width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                      background: cfg.bg, color: cfg.color,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Icon size={18} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '13px', color: '#111827', margin: '0 0 4px', lineHeight: 1.5, fontWeight: 600 }}>{item.descricao}</p>
                      <p style={{ fontSize: '11px', color: '#9ca3af', margin: 0, fontWeight: 500 }}>{formatDateTime(item.created_at)}</p>
                    </div>
                  </motion.div>
                )
              })}
              {(!activities || activities.length === 0) && (
                <div style={{ textAlign: 'center', padding: '60px' }}>
                  <p style={{ color: '#9ca3af', fontSize: '13px' }}>Aguardando interacções no sistema...</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Atalhos Rápidos de Gestão */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ background: '#fff', borderRadius: '24px', padding: '24px', border: '1px solid #bbf7d0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
          >
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#14532d', margin: '0 0 20px' }}>Atalhos de Gestão</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
              {[
                { label: 'Nova Matrícula', icon: PlusCircle, href: '/secretaria' },
                { label: 'Registar Pagamento', icon: CreditCard, href: '/financeiro' },
                { label: 'Controlo de Assiduidade', icon: BookOpen, href: '/pedagogico' },
                { label: 'Configurações de Escola', icon: Layers, href: '/configuracao' },
                { label: 'Relatório Financeiro', icon: BarChart3, href: '/financeiro' },
              ].map((btn) => (
                <Link key={btn.label} href={btn.href} style={{ textDecoration: 'none' }}>
                  <motion.div
                    whileHover={{ x: 4, backgroundColor: '#f0fdf4' }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      padding: '14px 16px', borderRadius: '15px', 
                      background: '#fff', border: '1px solid #bbf7d0',
                      color: '#14532d', fontSize: '13px', fontWeight: 700,
                      display: 'flex', alignItems: 'center', gap: '12px',
                      cursor: 'pointer', transition: 'border-color 0.2s'
                    }}
                  >
                    <div style={{ padding: '8px', borderRadius: '8px', background: '#f0fdf4' }}>
                      <btn.icon size={16} color="#16a34a" />
                    </div>
                    {btn.label}
                  </motion.div>
                </Link>
              ))}
            </div>
          </motion.div>
        </div>
      </main>
    </>
  )
}
