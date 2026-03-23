import { Topbar } from '@/components/layout/topbar'
import { dashboardMetrics, recentActivity, classes, payments } from '@/lib/mock-data'
import { formatCurrency, formatDateTime } from '@/lib/utils'

const overdue = payments.filter(p => p.status === 'overdue')

const activityConfig: Record<string, { bg: string; color: string; label: string }> = {
  enrollment: { bg: '#dcfce7', color: '#16a34a', label: '+' },
  payment:    { bg: '#dcfce7', color: '#16a34a', label: 'Kz' },
  alert:      { bg: '#fee2e2', color: '#dc2626', label: '!' },
  document:   { bg: '#dbeafe', color: '#2563eb', label: 'D' },
  grade:      { bg: '#ede9fe', color: '#7c3aed', label: 'N' },
}

export default function DashboardPage() {
  const revPct = Math.round((dashboardMetrics.monthlyRevenue / dashboardMetrics.revenueTarget) * 100)

  return (
    <>
      <Topbar title="Dashboard" action={{ label: '+ Nova matricula' }} />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        {/* Metricas */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
          {[
            { label: 'Alunos activos', value: String(dashboardMetrics.totalStudents), sub: '+12 este mes', subColor: '#16a34a', pct: 85, barColor: '#16a34a' },
            { label: 'Turmas', value: String(dashboardMetrics.totalClasses), sub: 'Ano lectivo 2025/2026', subColor: '#6b7280', pct: 100, barColor: '#16a34a' },
            { label: 'Receita do mes', value: formatCurrency(dashboardMetrics.monthlyRevenue), sub: `${revPct}% da meta`, subColor: '#16a34a', pct: revPct, barColor: '#16a34a' },
            { label: 'Em atraso', value: String(dashboardMetrics.overdueCount), sub: '+3 face a Fevereiro', subColor: '#dc2626', pct: 15, barColor: '#dc2626' },
          ].map((m) => (
            <div key={m.label} style={{ background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #bbf7d0' }}>
              <p style={{ fontSize: '11px', fontWeight: 500, color: '#6b7280', margin: '0 0 6px' }}>{m.label}</p>
              <p style={{ fontSize: '24px', fontWeight: 700, color: '#14532d', margin: '0 0 4px', lineHeight: 1 }}>{m.value}</p>
              <p style={{ fontSize: '11px', color: m.subColor, margin: '0 0 8px' }}>{m.sub}</p>
              <div style={{ height: '4px', background: '#dcfce7', borderRadius: '99px' }}>
                <div style={{ height: '4px', borderRadius: '99px', background: m.barColor, width: `${Math.min(m.pct, 100)}%` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Linha 2 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>

          {/* Inadimplencia */}
          <div style={{ background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #bbf7d0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <p style={{ fontSize: '13px', fontWeight: 600, color: '#14532d', margin: 0 }}>Inadimplencia</p>
              <span style={{ fontSize: '11px', color: '#16a34a', cursor: 'pointer' }}>Ver todos</span>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr>
                  {['Aluno', 'Turma', 'Valor', 'Estado'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '4px 6px', color: '#9ca3af', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', borderBottom: '1px solid #f3f4f6' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {overdue.slice(0, 4).map((p, i) => (
                  <tr key={p.id} style={{ borderBottom: i < 3 ? '1px solid #f9fafb' : 'none' }}>
                    <td style={{ padding: '8px 6px', fontWeight: 500 }}>{p.studentName}</td>
                    <td style={{ padding: '8px 6px', color: '#6b7280' }}>{p.className}</td>
                    <td style={{ padding: '8px 6px', color: '#dc2626', fontWeight: 600 }}>{formatCurrency(p.amount)}</td>
                    <td style={{ padding: '8px 6px' }}>
                      <span style={{ background: '#fee2e2', color: '#991b1b', fontSize: '10px', fontWeight: 600, padding: '2px 7px', borderRadius: '99px' }}>
                        Atraso
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Ocupacao */}
          <div style={{ background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #bbf7d0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <p style={{ fontSize: '13px', fontWeight: 600, color: '#14532d', margin: 0 }}>Ocupacao por turma</p>
              <span style={{ fontSize: '11px', color: '#16a34a', cursor: 'pointer' }}>Ver todas</span>
            </div>
            {classes.map((c) => {
              const pct = Math.round((c.enrolled / c.capacity) * 100)
              return (
                <div key={c.id} style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '12px', color: '#374151' }}>{c.name}</span>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#14532d' }}>{c.enrolled}/{c.capacity}</span>
                  </div>
                  <div style={{ height: '6px', background: '#dcfce7', borderRadius: '99px' }}>
                    <div style={{ height: '6px', borderRadius: '99px', background: '#16a34a', width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Linha 3 */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>

          {/* Actividade */}
          <div style={{ background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #bbf7d0' }}>
            <p style={{ fontSize: '13px', fontWeight: 600, color: '#14532d', margin: '0 0 12px' }}>Actividade recente</p>
            {recentActivity.map((item, i) => {
              const cfg = activityConfig[item.type] || activityConfig.enrollment
              return (
                <div key={item.id} style={{
                  display: 'flex', gap: '10px', alignItems: 'flex-start',
                  padding: '8px 0', borderBottom: i < recentActivity.length - 1 ? '1px solid #f9fafb' : 'none',
                }}>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '7px', flexShrink: 0,
                    background: cfg.bg, color: cfg.color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '10px', fontWeight: 700,
                  }}>
                    {cfg.label}
                  </div>
                  <div>
                    <p style={{ fontSize: '12px', color: '#374151', margin: '0 0 2px', lineHeight: 1.4 }}>{item.description}</p>
                    <p style={{ fontSize: '10px', color: '#9ca3af', margin: 0 }}>{formatDateTime(item.timestamp)}</p>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Accoes rapidas */}
          <div style={{ background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #bbf7d0' }}>
            <p style={{ fontSize: '13px', fontWeight: 600, color: '#14532d', margin: '0 0 12px' }}>Accoes rapidas</p>
            {['Nova matricula', 'Registar pagamento', 'Lancar notas', 'Emitir declaracao', 'Relatorio mensal'].map((label) => (
              <button key={label} style={{
                width: '100%', textAlign: 'left', padding: '9px 12px',
                borderRadius: '8px', marginBottom: '8px', cursor: 'pointer',
                background: '#f0fdf4', border: '1px solid #bbf7d0',
                color: '#14532d', fontSize: '12px', fontWeight: 500,
                display: 'flex', alignItems: 'center', gap: '8px',
              }}>
                <span style={{ width: '18px', height: '18px', background: '#16a34a', borderRadius: '4px', flexShrink: 0, display: 'inline-block' }} />
                {label}
              </button>
            ))}
          </div>
        </div>
      </main>
    </>
  )
}