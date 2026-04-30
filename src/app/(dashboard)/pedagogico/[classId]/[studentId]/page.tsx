'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Topbar } from '@/components/layout/topbar'
import { useAluno, useDisciplinas, useNotasAluno, useUpsertNota } from '@/lib/queries/hooks'
import { calcMAC, calcNotaTrimestral, calcNotaFinal, getSituacao } from '@/lib/utils'
import { ArrowLeft, Save, Loader2, Info, BookOpen } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

type TriData = { ac1: string; ac2: string; ac3: string; as: string }
type SubGrades = { t1: TriData; t2: TriData; t3: TriData }
const emptyTri = (): TriData => ({ ac1: '', ac2: '', ac3: '', as: '' })

const sitStyle: Record<string, { label: string; bg: string; color: string }> = {
  aprovado:  { label: 'Aprovado',  bg: '#dcfce7', color: '#166534' },
  exame:     { label: 'Exame',     bg: '#fef9c3', color: '#854d0e' },
  reprovado: { label: 'Reprovado', bg: '#fee2e2', color: '#991b1b' },
}

export default function AlunoNotasPage({ params }: { params: { classId: string; studentId: string } }) {
  const router = useRouter()
  const [trimestre, setTrimestre] = useState<1|2|3>(1)
  const [saving, setSaving] = useState(false)
  const [grades, setGrades] = useState<Record<string, SubGrades>>({})

  const { data: student, isLoading: loadingStudent } = useAluno(params.studentId)
  const { data: subjects, isLoading: loadingSubjects } = useDisciplinas(student?.turma?.classe_id)
  const { data: dbNotas, isLoading: loadingNotas } = useNotasAluno(params.studentId)
  const upsertMutation = useUpsertNota()

  useEffect(() => {
    if (subjects && dbNotas) {
      const init: Record<string, SubGrades> = {}
      subjects.forEach(s => {
        init[s.id] = { t1: emptyTri(), t2: emptyTri(), t3: emptyTri() }
        const notasSub = dbNotas.filter(n => n.disciplina_id === s.id)
        notasSub.forEach(n => {
          const t = `t${n.trimestre[0]}` as keyof SubGrades
          init[s.id][t] = {
            ac1: n.ac1?.toString() || '',
            ac2: n.ac2?.toString() || '',
            ac3: n.ac3?.toString() || '',
            as: n.as_nota?.toString() || ''
          }
        })
      })
      setGrades(init)
    }
  }, [subjects, dbNotas])

  if (loadingStudent || loadingSubjects) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0fdf4' }}>
        <Loader2 size={32} color="#15803d" className="animate-spin" />
      </div>
    )
  }

  if (!student) return null

  const tKey = `t${trimestre}` as 't1'|'t2'|'t3'

  function update(subId: string, field: keyof TriData, val: string) {
    setGrades(prev => ({
      ...prev,
      [subId]: { ...prev[subId], [tKey]: { ...prev[subId][tKey], [field]: val } }
    }))
  }

  function parse(v: string): number | null {
    const n = parseFloat(v)
    return isNaN(n) ? null : Math.min(20, Math.max(0, n))
  }

  function getNT(subId: string, t: 't1'|'t2'|'t3') {
    const d = grades[subId]?.[t] || emptyTri()
    const mac = calcMAC(parse(d.ac1), parse(d.ac2), parse(d.ac3))
    return calcNotaTrimestral(mac, parse(d.as))
  }

  function getNF(subId: string) {
    return calcNotaFinal(getNT(subId,'t1'), getNT(subId,'t2'), getNT(subId,'t3'))
  }

  const handleSaveAll = async () => {
    setSaving(true)
    try {
      const promises = subjects?.map(s => {
        const d = grades[s.id][tKey]
        return upsertMutation.mutateAsync({
          aluno_id: params.studentId,
          disciplina_id: s.id,
          turma_id: params.classId,
          trimestre: `${trimestre}T` as any,
          ac1: parse(d.ac1),
          ac2: parse(d.ac2),
          ac3: parse(d.ac3),
          as_nota: parse(d.as)
        })
      }) || []
      await Promise.all(promises)
    } catch (err) {
      alert('Erro ao guardar notas')
    } finally {
      setSaving(false)
    }
  }

  const inp = (extra = {}) => ({
    width: '48px', padding: '6px 4px', borderRadius: '8px',
    border: '1px solid #bbf7d0', background: '#f9fafb',
    fontSize: '13px', fontWeight: 600, outline: 'none', textAlign: 'center' as const,
    transition: 'all 0.2s',
    ...extra,
  })

  return (
    <>
      <Topbar
        title={`Avaliação — ${student.nome}`}
        action={{ label: 'Guardar Notas', onClick: handleSaveAll, loading: saving }}
      />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        <motion.button 
          whileHover={{ x: -4 }}
          onClick={() => router.back()} 
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600, marginBottom: '24px' }}
        >
          <ArrowLeft size={16} /> Voltar para a turma
        </motion.button>

        {/* Aluno Card */}
        <div style={{ background: '#fff', borderRadius: '20px', padding: '24px', border: '1px solid #bbf7d0', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: '#15803d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 800, color: '#fff', flexShrink: 0 }}>
            {student.nome[0]}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#111827', margin: '0 0 4px' }}>{student.nome}</h2>
            <p style={{ fontSize: '13px', color: '#6b7280', margin: 0, fontWeight: 500 }}>{student.turma?.nome} · {student.doc_numero}</p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            {subjects?.map(s => {
              const nf = getNF(s.id)
              const sit = getSituacao(nf)
              if (sit === 'reprovado') return <span key={s.id} style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#dc2626' }} title={`${s.nome}: Reprovado`} />
              return null
            })}
          </div>
        </div>

        {/* Trimestre Selector */}
        <div style={{ display: 'flex', gap: '4px', background: '#fff', padding: '4px', borderRadius: '12px', border: '1px solid #bbf7d0', width: 'fit-content', marginBottom: '24px' }}>
          {([1,2,3] as const).map(t => (
            <button key={t} onClick={() => setTrimestre(t)} style={{
              padding: '10px 24px', borderRadius: '10px', border: 'none', fontSize: '13px',
              fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s',
              background: trimestre === t ? '#15803d' : 'transparent',
              color: trimestre === t ? '#fff' : '#6b7280',
            }}>
              {t}° Trimestre
            </button>
          ))}
        </div>

        {/* Table */}
        <div style={{ background: '#fff', borderRadius: '24px', border: '1px solid #bbf7d0', overflow: 'hidden', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                {[
                  { label: 'Disciplina',  align: 'left' },
                  { label: 'AC1',         align: 'center' },
                  { label: 'AC2',         align: 'center' },
                  { label: 'AC3',         align: 'center' },
                  { label: 'MAC',         align: 'center', color: '#15803d' },
                  { label: 'AS (PP)',     align: 'center', color: '#d97706' },
                  { label: 'NT',          align: 'center', color: '#15803d' },
                  { label: 'NF',          align: 'center', color: '#14532d' },
                  { label: 'Situação',    align: 'center' },
                ].map(h => (
                  <th key={h.label} style={{ textAlign: h.align as any, padding: '16px 20px', fontSize: '11px', fontWeight: 800, color: h.color || '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #f0fdf4' }}>
                    {h.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {subjects?.map((sub, i) => {
                const d = grades[sub.id]?.[tKey] || emptyTri()
                const mac = calcMAC(parse(d.ac1), parse(d.ac2), parse(d.ac3))
                const nt = calcNotaTrimestral(mac, parse(d.as))
                const nf = getNF(sub.id)
                const sit = getSituacao(nf)
                const sl = sit ? sitStyle[sit] : null

                return (
                  <tr key={sub.id} style={{ borderBottom: i < (subjects?.length || 0) - 1 ? '1px solid #f9fafb' : 'none' }}>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', background: '#f0fdf4', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <BookOpen size={14} color="#15803d" />
                        </div>
                        <span style={{ fontSize: '14px', fontWeight: 600, color: '#111827' }}>{sub.nome}</span>
                      </div>
                    </td>
                    {(['ac1','ac2','ac3'] as const).map(f => (
                      <td key={f} style={{ padding: '8px 4px', textAlign: 'center' }}>
                        <input type="number" min="0" max="20" step="0.5"
                          value={d[f]} onChange={e => update(sub.id, f, e.target.value)}
                          style={inp()} />
                      </td>
                    ))}
                    <td style={{ padding: '8px 4px', textAlign: 'center' }}>
                        <span style={{ fontSize: '13px', fontWeight: 800, color: '#15803d' }}>{mac?.toFixed(1) || '—'}</span>
                    </td>
                    <td style={{ padding: '8px 4px', textAlign: 'center' }}>
                      <input type="number" min="0" max="20" step="0.5"
                        value={d.as} onChange={e => update(sub.id, 'as', e.target.value)}
                        style={inp({ color: '#d97706', borderColor: '#fed7aa' })} />
                    </td>
                    <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: '#15803d' }}>{nt?.toFixed(1) || '—'}</span>
                    </td>
                    <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: '#14532d' }}>{nf?.toFixed(1) || '—'}</span>
                    </td>
                    <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                      {sl ? (
                        <span style={{ background: sl.bg, color: sl.color, fontSize: '10px', fontWeight: 800, padding: '4px 10px', borderRadius: '99px', textTransform: 'uppercase' }}>
                          {sl.label}
                        </span>
                      ) : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Info Card */}
        <div style={{ marginTop: '24px', display: 'flex', gap: '16px', alignItems: 'flex-start', padding: '20px', background: '#fff', borderRadius: '16px', border: '1px solid #bbf7d0' }}>
          <Info size={20} color="#15803d" style={{ marginTop: '2px' }} />
          <div style={{ fontSize: '13px', color: '#6b7280', lineHeight: 1.6 }}>
            <p style={{ margin: '0 0 8px', fontWeight: 700, color: '#14532d' }}>Critérios de Avaliação:</p>
            <ul style={{ margin: 0, paddingLeft: '20px' }}>
              <li><strong>MAC:</strong> Média de Avaliação Contínua (AC1+AC2+AC3 / 3)</li>
              <li><strong>NT:</strong> Nota Trimestral (MAC * 0.4 + AS * 0.6)</li>
              <li><strong>NF:</strong> Nota Final (Média das NT dos 3 trimestres)</li>
              <li><strong>Aprovação:</strong> NF ≥ 10 (Sem exame) ou NF ≥ 7 (Com exame)</li>
            </ul>
          </div>
        </div>
      </main>
    </>
  )
}
