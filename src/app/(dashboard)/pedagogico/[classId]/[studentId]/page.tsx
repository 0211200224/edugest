'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Topbar } from '@/components/layout/topbar'
import { getStudentById, getSubjectsByClass } from '@/lib/mock-data'
import { calcMAC, calcNotaTrimestral, calcNotaFinal, getSituacao } from '@/lib/utils'
import { ArrowLeft, Save } from 'lucide-react'

type TriData = { ac1: string; ac2: string; ac3: string; as: string }
type SubGrades = { t1: TriData; t2: TriData; t3: TriData }
const emptyTri = (): TriData => ({ ac1: '', ac2: '', ac3: '', as: '' })

const sitStyle: Record<string, { label: string; bg: string; color: string }> = {
  aprovado:  { label: 'Aprovado',  bg: '#dcfce7', color: '#166534' },
  exame:     { label: 'Exame',     bg: '#fef9c3', color: '#854d0e' },
  reprovado: { label: 'Reprovado', bg: '#fee2e2', color: '#991b1b' },
}

export default function AlunoNotasPage({ params }: { params: { classId: string; studentId: string } }) {
  const router   = useRouter()
  const student  = getStudentById(params.studentId)
  const subjects = getSubjectsByClass(params.classId)

  const [trimestre, setTrimestre] = useState<1|2|3>(1)
  const [saved, setSaved]         = useState(false)
  const [grades, setGrades]       = useState<Record<string, SubGrades>>(() => {
    const init: Record<string, SubGrades> = {}
    subjects.forEach(s => { init[s.id] = { t1: emptyTri(), t2: emptyTri(), t3: emptyTri() } })
    return init
  })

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

  const approved = subjects.filter(s => getSituacao(getNF(s.id)) === 'aprovado').length
  const exam     = subjects.filter(s => getSituacao(getNF(s.id)) === 'exame').length
  const failed   = subjects.filter(s => getSituacao(getNF(s.id)) === 'reprovado').length

  const inp = (extra = {}) => ({
    width: '48px', padding: '5px 4px', borderRadius: '6px',
    border: '1px solid #bbf7d0', background: '#f9fafb',
    fontSize: '12px', outline: 'none', textAlign: 'center' as const,
    ...extra,
  })

  const currentData = (subId: string) => grades[subId]?.[tKey] || emptyTri()

  return (
    <>
      <Topbar
        title={`Notas — ${student.name}`}
        action={{ label: 'Guardar', onClick: () => { setSaved(true); setTimeout(() => setSaved(false), 2500) } }}
      />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', marginBottom: '20px' }}>
          <ArrowLeft size={16} /> Voltar para a turma
        </button>

        {/* Header aluno */}
        <div style={{ background: '#fff', borderRadius: '12px', padding: '16px 20px', border: '1px solid #bbf7d0', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: student.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
            {student.photoInitials}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#111827', margin: '0 0 2px' }}>{student.name}</h2>
            <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>{student.className} · {student.docNumber}</p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ background: '#dcfce7', color: '#166534', padding: '4px 10px', borderRadius: '99px', fontSize: '12px', fontWeight: 600 }}>{approved} Aprovado</span>
            <span style={{ background: '#fef9c3', color: '#854d0e', padding: '4px 10px', borderRadius: '99px', fontSize: '12px', fontWeight: 600 }}>{exam} Exame</span>
            <span style={{ background: '#fee2e2', color: '#991b1b', padding: '4px 10px', borderRadius: '99px', fontSize: '12px', fontWeight: 600 }}>{failed} Reprovado</span>
          </div>
        </div>

        {/* Selector trimestre */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', gap: '4px', background: '#fff', padding: '4px', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
            {([1,2,3] as const).map(t => (
              <button key={t} onClick={() => setTrimestre(t)} style={{
                padding: '8px 20px', borderRadius: '8px', border: 'none', fontSize: '13px',
                fontWeight: 500, cursor: 'pointer',
                background: trimestre === t ? '#15803d' : 'transparent',
                color: trimestre === t ? '#fff' : '#6b7280',
              }}>
                {t}° Trimestre
              </button>
            ))}
          </div>
          {saved && (
            <div style={{ background: '#dcfce7', color: '#166534', padding: '8px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Save size={13} /> Guardado
            </div>
          )}
        </div>

        {/* Legenda */}
        <div style={{ background: '#fff', borderRadius: '10px', padding: '10px 16px', border: '1px solid #bbf7d0', marginBottom: '12px', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          {[
            { key: 'AC1, AC2, AC3', desc: 'Avaliacoes Continuas (0-20)' },
            { key: 'MAC',           desc: 'Media das AC' },
            { key: 'AS',            desc: 'Avaliacao Sistematica / Prova Provincial (0-20)' },
            { key: 'NT',            desc: '(MAC + AS + AS) / 3' },
            { key: 'NF',            desc: 'Media dos 3 trimestres' },
          ].map(l => (
            <span key={l.key} style={{ fontSize: '11px', color: '#6b7280' }}>
              <strong style={{ color: '#374151' }}>{l.key}</strong> = {l.desc}
            </span>
          ))}
        </div>

        {/* Tabela */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '720px' }}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                {[
                  { label: 'Disciplina',  w: '180px', color: '#6b7280' },
                  { label: 'AC1',         w: '60px',  color: '#6b7280' },
                  { label: 'AC2',         w: '60px',  color: '#6b7280' },
                  { label: 'AC3',         w: '60px',  color: '#6b7280' },
                  { label: 'MAC',         w: '60px',  color: '#15803d' },
                  { label: 'AS (PP)',     w: '70px',  color: '#d97706' },
                  { label: 'NT',          w: '60px',  color: '#15803d' },
                  { label: 'NF',          w: '60px',  color: '#14532d' },
                  { label: 'Situacao',    w: '100px', color: '#6b7280' },
                ].map(h => (
                  <th key={h.label} style={{ textAlign: 'center', padding: '10px 8px', fontSize: '11px', fontWeight: 600, color: h.color, textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4', minWidth: h.w }}>
                    {h.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {subjects.map((sub, i) => {
                const d   = currentData(sub.id)
                const mac = calcMAC(parse(d.ac1), parse(d.ac2), parse(d.ac3))
                const nt  = calcNotaTrimestral(mac, parse(d.as))
                const nf  = getNF(sub.id)
                const sit = getSituacao(nf)
                const sl  = sit ? sitStyle[sit] : null

                return (
                  <tr key={sub.id} style={{ borderBottom: i < subjects.length - 1 ? '1px solid #f9fafb' : 'none', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                    <td style={{ padding: '10px 16px', fontSize: '13px', fontWeight: 500, color: '#111827', textAlign: 'left' }}>
                      {sub.name}
                      <span style={{ display: 'block', fontSize: '10px', color: '#9ca3af', fontWeight: 400 }}>{sub.weeklyHours}h/sem</span>
                    </td>
                    {(['ac1','ac2','ac3'] as const).map(f => (
                      <td key={f} style={{ padding: '8px 4px', textAlign: 'center' }}>
                        <input type="number" min="0" max="20" step="0.5"
                          value={d[f]} onChange={e => update(sub.id, f, e.target.value)}
                          placeholder="—" style={inp()} />
                      </td>
                    ))}
                    <td style={{ padding: '8px 4px', textAlign: 'center' }}>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: mac === null ? '#9ca3af' : mac >= 10 ? '#16a34a' : '#dc2626' }}>
                        {mac?.toFixed(1) ?? '—'}
                      </span>
                    </td>
                    <td style={{ padding: '8px 4px', textAlign: 'center' }}>
                      <input type="number" min="0" max="20" step="0.5"
                        value={d.as} onChange={e => update(sub.id, 'as', e.target.value)}
                        placeholder="—" style={inp({ border: '1px solid #fbbf24' })} />
                    </td>
                    <td style={{ padding: '8px 4px', textAlign: 'center' }}>
                      <span style={{ fontSize: '14px', fontWeight: 700, color: nt === null ? '#9ca3af' : nt >= 10 ? '#16a34a' : '#dc2626' }}>
                        {nt?.toFixed(1) ?? '—'}
                      </span>
                    </td>
                    <td style={{ padding: '8px 4px', textAlign: 'center' }}>
                      <span style={{ fontSize: '14px', fontWeight: 700, color: nf === null ? '#9ca3af' : nf >= 10 ? '#14532d' : '#dc2626' }}>
                        {nf?.toFixed(1) ?? '—'}
                      </span>
                    </td>
                    <td style={{ padding: '8px 8px', textAlign: 'center' }}>
                      {sl ? (
                        <span style={{ background: sl.bg, color: sl.color, fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px', whiteSpace: 'nowrap' }}>{sl.label}</span>
                      ) : <span style={{ color: '#9ca3af', fontSize: '12px' }}>—</span>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </main>
    </>
  )
}