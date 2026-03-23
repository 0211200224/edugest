'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Topbar } from '@/components/layout/topbar'
import { classes, students, attendanceSummary, getSubjectsByClass } from '@/lib/mock-data'
import { ArrowLeft, AlertTriangle, BookOpen } from 'lucide-react'

export default function TurmaPage({ params }: { params: { classId: string } }) {
  const router = useRouter()
  const [tab, setTab] = useState<'students' | 'attendance'>('students')
  const [selectedSubject, setSubject] = useState('')

  const turma        = classes.find(c => c.id === params.classId)
  const classStudents = students.filter(s => s.classId === params.classId)
  const classSubjects = getSubjectsByClass(params.classId)

  if (!turma) return null

  if (!selectedSubject && classSubjects.length > 0) {
    setSubject(classSubjects[0].id)
  }

  const tabStyle = (t: string) => ({
    padding: '8px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 500,
    cursor: 'pointer', border: 'none',
    background: tab === t ? '#15803d' : 'transparent',
    color: tab === t ? '#fff' : '#6b7280',
  })

  // Frequencia simulada por disciplina e aluno
  const getFreq = (studentId: string) => {
    const base = attendanceSummary.find(a => a.studentId === studentId)
    if (!base) return { attended: 40, total: 45, pct: 88.9, atRisk: false }
    return { attended: base.attended, total: base.totalClasses, pct: base.percentage, atRisk: base.atRisk }
  }

  return (
    <>
      <Topbar title={turma.name} />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', marginBottom: '20px' }}>
          <ArrowLeft size={16} /> Voltar
        </button>

        {/* Info turma */}
        <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', border: '1px solid #bbf7d0', marginBottom: '20px', display: 'flex', gap: '32px', flexWrap: 'wrap', alignItems: 'center' }}>
          {[
            { label: 'Turma',       value: turma.name },
            { label: 'Director',    value: turma.teacherName },
            { label: 'Turno',       value: turma.shift === 'morning' ? 'Manha' : 'Tarde' },
            { label: 'Alunos',      value: `${turma.enrolled}/${turma.capacity}` },
            { label: 'Disciplinas', value: String(classSubjects.length) },
          ].map(f => (
            <div key={f.label}>
              <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0 0 2px', fontWeight: 500, textTransform: 'uppercase' }}>{f.label}</p>
              <p style={{ fontSize: '14px', fontWeight: 600, color: '#14532d', margin: 0 }}>{f.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', background: '#fff', padding: '4px', borderRadius: '10px', border: '1px solid #bbf7d0', width: 'fit-content' }}>
          <button style={tabStyle('students')}   onClick={() => setTab('students')}>Alunos e notas</button>
          <button style={tabStyle('attendance')} onClick={() => setTab('attendance')}>Frequencia por disciplina</button>
        </div>

        {/* Tab Alunos */}
        {tab === 'students' && (
          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  {['Aluno', 'Numero', 'Frequencia geral', 'Estado', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {classStudents.map((s, i) => {
                  const att = attendanceSummary.find(a => a.studentId === s.id)
                  return (
                    <tr key={s.id}
                      onClick={() => router.push(`/pedagogico/${params.classId}/${s.id}`)}
                      style={{ borderBottom: i < classStudents.length - 1 ? '1px solid #f9fafb' : 'none', cursor: 'pointer' }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: s.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                            {s.photoInitials}
                          </div>
                          <span style={{ fontSize: '13px', fontWeight: 500, color: '#111827' }}>{s.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280', fontFamily: 'monospace' }}>{s.docNumber}</td>
                      <td style={{ padding: '12px 16px' }}>
                        {att ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '80px', height: '6px', background: '#f3f4f6', borderRadius: '99px' }}>
                              <div style={{ height: '6px', borderRadius: '99px', background: att.atRisk ? '#ef4444' : '#16a34a', width: `${att.percentage}%` }} />
                            </div>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: att.atRisk ? '#dc2626' : '#16a34a' }}>{att.percentage.toFixed(1)}%</span>
                          </div>
                        ) : <span style={{ fontSize: '12px', color: '#9ca3af' }}>—</span>}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {att?.atRisk ? (
                          <span style={{ background: '#fee2e2', color: '#991b1b', fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            <AlertTriangle size={10} /> Em risco
                          </span>
                        ) : (
                          <span style={{ background: '#dcfce7', color: '#166634', fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px' }}>Regular</span>
                        )}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: 500 }}>Lancar notas →</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab Frequencia */}
        {tab === 'attendance' && (
          <div>
            {/* Selector disciplina */}
            <div style={{ background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #bbf7d0', marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BookOpen size={16} color="#15803d" />
                <span style={{ fontSize: '13px', fontWeight: 500, color: '#14532d' }}>Disciplina:</span>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {classSubjects.map(sub => (
                  <button
                    key={sub.id}
                    onClick={() => setSubject(sub.id)}
                    style={{
                      padding: '6px 12px', borderRadius: '99px', fontSize: '12px',
                      fontWeight: selectedSubject === sub.id ? 600 : 400,
                      cursor: 'pointer', border: 'none',
                      background: selectedSubject === sub.id ? '#15803d' : '#f0fdf4',
                      color: selectedSubject === sub.id ? '#fff' : '#374151',
                      boxShadow: selectedSubject === sub.id ? 'none' : '0 0 0 1px #bbf7d0',
                    }}
                  >
                    {sub.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #f0fdf4', background: '#f9fafb' }}>
                <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>
                  Frequencia da disciplina: <strong style={{ color: '#14532d' }}>
                    {classSubjects.find(s => s.id === selectedSubject)?.name || '—'}
                  </strong> — {classStudents.length} alunos
                </p>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9fafb' }}>
                    {['Aluno', 'Total aulas', 'Presencas', 'Faltas', 'Percentagem', 'Estado'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {classStudents.map((s, i) => {
                    const freq = getFreq(s.id)
                    return (
                      <tr key={s.id} style={{ borderBottom: i < classStudents.length - 1 ? '1px solid #f9fafb' : 'none' }}>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: s.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                              {s.photoInitials}
                            </div>
                            <span style={{ fontSize: '13px', fontWeight: 500 }}>{s.name}</span>
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '13px', color: '#374151' }}>{freq.total}</td>
                        <td style={{ padding: '12px 16px', fontSize: '13px', color: '#16a34a', fontWeight: 600 }}>{freq.attended}</td>
                        <td style={{ padding: '12px 16px', fontSize: '13px', color: '#dc2626', fontWeight: 600 }}>{freq.total - freq.attended}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '80px', height: '6px', background: '#f3f4f6', borderRadius: '99px' }}>
                              <div style={{ height: '6px', borderRadius: '99px', background: freq.atRisk ? '#ef4444' : '#16a34a', width: `${freq.pct}%` }} />
                            </div>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: freq.atRisk ? '#dc2626' : '#16a34a' }}>{freq.pct.toFixed(1)}%</span>
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          {freq.atRisk ? (
                            <span style={{ background: '#fee2e2', color: '#991b1b', fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px' }}>Em risco</span>
                          ) : (
                            <span style={{ background: '#dcfce7', color: '#166534', fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px' }}>Regular</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </>
  )
}