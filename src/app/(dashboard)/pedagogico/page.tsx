'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Topbar } from '@/components/layout/topbar'
import { useTurmas, useAlunos } from '@/lib/queries/hooks'
import { Users, BookOpen, AlertTriangle, GraduationCap, School, MapPin } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const levels = [
  { value: 'all', label: 'Todas' },
  { value: '8',   label: '8ª Classe' },
  { value: '9',   label: '9ª Classe' },
  { value: '10',  label: '10ª Classe' },
  { value: '11',  label: '11ª Classe' },
  { value: '12',  label: '12ª Classe' },
]

export default function PedagogicoPage() {
  const router = useRouter()
  const [levelFilter, setLevel] = useState('all')

  const { data: turmas, isLoading: loadingTurmas } = useTurmas()
  const { data: alunos, isLoading: loadingAlunos } = useAlunos()

  const filteredTurmas = turmas?.filter(c =>
    levelFilter === 'all' || c.classe?.nome?.includes(levelFilter)
  )

  const stats = [
    { label: 'Total de Turmas', value: turmas?.length ?? 0, color: '#14532d', icon: BookOpen },
    { label: 'Total de Alunos', value: alunos?.length ?? 0, color: '#14532d', icon: GraduationCap },
    { label: 'Ocupação Média', value: turmas?.length ? Math.round((alunos?.length || 0) / turmas.length) : 0, color: '#15803d', icon: Users },
  ]

  return (
    <>
      <Topbar title="Direcção Pedagógica" />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px', marginBottom: '32px' }}>
          {stats.map((m, i) => (
            <motion.div 
              key={m.label} 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              style={{ background: '#fff', borderRadius: '16px', padding: '24px', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', gap: '20px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
            >
              <div style={{ width: '56px', height: '56px', background: '#f0fdf4', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '1px solid #dcfce7' }}>
                <m.icon size={24} color="#15803d" />
              </div>
              <div>
                <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 4px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.025em' }}>{m.label}</p>
                <p style={{ fontSize: '28px', fontWeight: 800, color: m.color, margin: 0, lineHeight: 1 }}>{m.value}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Filtro por nível */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap', padding: '4px', background: '#fff', borderRadius: '14px', border: '1px solid #bbf7d0', width: 'fit-content' }}>
          {levels.map(l => (
            <button
              key={l.value}
              onClick={() => setLevel(l.value)}
              style={{
                padding: '10px 20px', borderRadius: '10px', fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer', border: 'none', transition: 'all 0.2s',
                background: levelFilter === l.value ? '#15803d' : 'transparent',
                color: levelFilter === l.value ? '#fff' : '#4b5563',
              }}
            >
              {l.label}
              {l.value !== 'all' && (
                <span style={{
                  marginLeft: '8px', fontSize: '10px', fontWeight: 800,
                  background: levelFilter === l.value ? 'rgba(255,255,255,0.2)' : '#f0fdf4',
                  color: levelFilter === l.value ? '#fff' : '#15803d',
                  padding: '2px 8px', borderRadius: '6px',
                }}>
                  {turmas?.filter(c => c.classe?.nome?.includes(l.value)).length ?? 0}
                </span>
              )}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#14532d', margin: 0 }}>
            {filteredTurmas?.length ?? 0} Turmas Encontradas
          </h2>
          <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>Escolha uma turma para gerir notas e assiduidade</p>
        </div>

        {/* Turmas Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          <AnimatePresence mode="popLayout">
            {loadingTurmas ? (
              [...Array(6)].map((_, i) => (
                <div key={`skel-t-${i}`} style={{ height: '180px', background: '#fff', borderRadius: '16px', border: '1px solid #bbf7d0', animation: 'pulse 2s infinite' }} />
              ))
            ) : (
              filteredTurmas?.map((c, i) => {
                const classStudents = alunos?.filter(s => s.turma_id === c.id) || []
                const pct = Math.round((classStudents.length / (c.capacidade || 40)) * 100)

                return (
                  <motion.div
                    key={c.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    whileHover={{ y: -4, boxShadow: '0 12px 20px -8px rgba(0,0,0,0.1)' }}
                    onClick={() => router.push(`/pedagogico/${c.id}`)}
                    style={{
                      background: '#fff', borderRadius: '20px', padding: '24px',
                      border: '1px solid #bbf7d0', cursor: 'pointer', transition: 'border-color 0.2s',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                      <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                        <div style={{ width: '48px', height: '48px', background: '#f0fdf4', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #dcfce7' }}>
                          <School size={20} color="#15803d" />
                        </div>
                        <div>
                          <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#14532d', margin: 0 }}>{c.nome}</h3>
                          <p style={{ fontSize: '13px', color: '#6b7280', margin: '2px 0 0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <MapPin size={12} /> Sala {c.sala}
                          </p>
                        </div>
                      </div>
                      <span style={{
                        background: c.periodo === 'manha' ? '#dcfce7' : '#fef9c3',
                        color: c.periodo === 'manha' ? '#166534' : '#854d0e',
                        fontSize: '11px', fontWeight: 800, padding: '5px 12px', borderRadius: '99px', textTransform: 'uppercase'
                      }}>
                        {c.periodo === 'manha' ? 'Manhã' : 'Tarde'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', alignItems: 'flex-end' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: '#374151' }}>
                        <strong style={{ color: '#15803d' }}>{classStudents.length}</strong> / {c.capacidade} alunos
                      </span>
                      <span style={{ fontSize: '13px', fontWeight: 800, color: pct >= 95 ? '#dc2626' : '#14532d' }}>{pct}%</span>
                    </div>
                    
                    <div style={{ height: '8px', background: '#f3f4f6', borderRadius: '99px', marginBottom: '20px', overflow: 'hidden' }}>
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        style={{ height: '100%', borderRadius: '99px', background: pct >= 95 ? 'linear-gradient(90deg, #ef4444, #dc2626)' : 'linear-gradient(90deg, #22c55e, #16a34a)' }} 
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '16px', borderTop: '1px solid #f9fafb' }}>
                    <div style={{ display: 'flex', WebkitMaskImage: 'linear-gradient(to right, black 80%, transparent)' } as any}>
                        {classStudents.slice(0, 4).map((s, idx) => (
                          <div key={s.id} style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#15803d', border: '2px solid #fff', marginLeft: idx === 0 ? 0 : -8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', fontWeight: 700, color: '#fff' }}>
                            {s.nome[0]}
                          </div>
                        ))}
                        {classStudents.length > 4 && (
                          <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#f3f4f6', border: '2px solid #fff', marginLeft: -8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', fontWeight: 700, color: '#6b7280' }}>
                            +{classStudents.length - 4}
                          </div>
                        )}
                      </div>
                      <button style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#15803d', padding: '6px 14px', borderRadius: '8px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>
                        Ver Pauta
                      </button>
                    </div>
                  </motion.div>
                )
              })
            )}
          </AnimatePresence>
        </div>

        {!loadingTurmas && filteredTurmas?.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '80px 40px', color: '#9ca3af' }}>
            <BookOpen size={48} style={{ margin: '0 auto 16px', opacity: 0.2 }} />
            <p style={{ fontSize: '15px', fontWeight: 500 }}>Nenhuma turma encontrada para este nível</p>
          </motion.div>
        )}
      </main>
    </>
  )
}
