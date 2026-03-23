'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Topbar } from '@/components/layout/topbar'
import { classes, students, attendanceSummary } from '@/lib/mock-data'
import { Users, BookOpen, AlertTriangle } from 'lucide-react'

const levels = [
  { value: 'all', label: 'Todas' },
  { value: '8',   label: '8a Classe' },
  { value: '9',   label: '9a Classe' },
  { value: '10',  label: '10a Classe' },
  { value: '11',  label: '11a Classe' },
  { value: '12',  label: '12a Classe' },
]

export default function PedagogicoPage() {
  const router = useRouter()
  const [levelFilter, setLevel] = useState('all')

  const atRiskCount = attendanceSummary.filter(a => a.atRisk).length

  const filteredClasses = classes.filter(c =>
    levelFilter === 'all' || String(c.level) === levelFilter
  )

  return (
    <>
      <Topbar title="Pedagogico" />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '12px', marginBottom: '24px' }}>
          {[
            { label: 'Total de turmas', value: classes.length,        color: '#14532d', icon: <BookOpen size={20} color="#15803d" /> },
            { label: 'Total de alunos', value: students.length,       color: '#14532d', icon: <Users size={20} color="#15803d" /> },
            { label: 'Alunos em risco', value: atRiskCount,           color: '#dc2626', icon: <AlertTriangle size={20} color="#dc2626" /> },
          ].map(m => (
            <div key={m.label} style={{ background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '44px', height: '44px', background: '#f0fdf4', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {m.icon}
              </div>
              <div>
                <p style={{ fontSize: '11px', color: '#6b7280', margin: '0 0 4px', fontWeight: 500 }}>{m.label}</p>
                <p style={{ fontSize: '24px', fontWeight: 700, color: m.color, margin: 0, lineHeight: 1 }}>{m.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filtro por nivel */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {levels.map(l => (
            <button
              key={l.value}
              onClick={() => setLevel(l.value)}
              style={{
                padding: '7px 16px', borderRadius: '99px', fontSize: '13px',
                fontWeight: levelFilter === l.value ? 600 : 400,
                cursor: 'pointer', border: 'none',
                background: levelFilter === l.value ? '#15803d' : '#fff',
                color: levelFilter === l.value ? '#fff' : '#374151',
                boxShadow: levelFilter === l.value ? 'none' : '0 0 0 1px #bbf7d0',
              }}
            >
              {l.label}
              {l.value !== 'all' && (
                <span style={{
                  marginLeft: '6px', fontSize: '10px', fontWeight: 600,
                  background: levelFilter === l.value ? 'rgba(255,255,255,0.25)' : '#f0fdf4',
                  color: levelFilter === l.value ? '#fff' : '#14532d',
                  padding: '1px 6px', borderRadius: '99px',
                }}>
                  {classes.filter(c => String(c.level) === l.value).length}
                </span>
              )}
            </button>
          ))}
        </div>

        <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 16px' }}>
          {filteredClasses.length} turma{filteredClasses.length !== 1 ? 's' : ''} encontrada{filteredClasses.length !== 1 ? 's' : ''} — clique numa turma para ver os alunos.
        </p>

        {/* Turmas */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '12px' }}>
          {filteredClasses.map(c => {
            const classStudents = students.filter(s => s.classId === c.id)
            const atRisk = attendanceSummary.filter(a =>
              classStudents.some(s => s.id === a.studentId) && a.atRisk
            ).length
            const pct = Math.round((c.enrolled / c.capacity) * 100)

            return (
              <div
                key={c.id}
                onClick={() => router.push(`/pedagogico/${c.id}`)}
                style={{
                  background: '#fff', borderRadius: '12px', padding: '20px',
                  border: '1px solid #bbf7d0', cursor: 'pointer',
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = '#16a34a')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = '#bbf7d0')}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#14532d', margin: 0 }}>{c.name}</h3>
                    </div>
                    <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>{c.teacherName}</p>
                  </div>
                  <span style={{
                    background: c.shift === 'morning' ? '#dcfce7' : '#fef9c3',
                    color: c.shift === 'morning' ? '#166534' : '#854d0e',
                    fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px', flexShrink: 0,
                  }}>
                    {c.shift === 'morning' ? 'Manha' : 'Tarde'}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#374151' }}>{c.enrolled}/{c.capacity} alunos</span>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: pct >= 95 ? '#dc2626' : '#14532d' }}>{pct}%</span>
                </div>
                <div style={{ height: '6px', background: '#f3f4f6', borderRadius: '99px', marginBottom: '12px' }}>
                  <div style={{ height: '6px', borderRadius: '99px', background: pct >= 95 ? '#ef4444' : '#16a34a', width: `${pct}%` }} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', color: '#9ca3af' }}>Sala {c.roomId.replace('r', '')}</span>
                  {atRisk > 0 ? (
                    <span style={{ background: '#fee2e2', color: '#991b1b', fontSize: '10px', fontWeight: 600, padding: '2px 8px', borderRadius: '99px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <AlertTriangle size={10} /> {atRisk} em risco
                    </span>
                  ) : (
                    <span style={{ background: '#dcfce7', color: '#166534', fontSize: '10px', fontWeight: 600, padding: '2px 8px', borderRadius: '99px' }}>
                      Regular
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {filteredClasses.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af', fontSize: '13px' }}>
            Nenhuma turma encontrada para este nivel
          </div>
        )}
      </main>
    </>
  )
}