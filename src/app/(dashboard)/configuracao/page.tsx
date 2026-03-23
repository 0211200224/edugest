'use client'

import { useState } from 'react'
import { Topbar } from '@/components/layout/topbar'
import { school, rooms, classes, subjects, employees } from '@/lib/mock-data'
import { Plus, Edit2, Trash2, School, DoorOpen, Users, BookOpen, Link } from 'lucide-react'

const tabs = [
  { id: 'school',     label: 'Escola',        icon: <School size={14} /> },
  { id: 'rooms',      label: 'Salas',         icon: <DoorOpen size={14} /> },
  { id: 'classes',    label: 'Turmas',        icon: <Users size={14} /> },
  { id: 'subjects',   label: 'Disciplinas',   icon: <BookOpen size={14} /> },
  { id: 'links',      label: 'Vinculos',      icon: <Link size={14} /> },
]

const shifts: Record<string, string> = {
  morning:   'Manha',
  afternoon: 'Tarde',
  evening:   'Noite',
}

export default function ConfiguracaoPage() {
  const [tab, setTab]           = useState('school')
  const [showModal, setModal]   = useState<string | null>(null)
  const [saved, setSaved]       = useState(false)

  const professors = employees.filter(e => e.role.includes('Professor') && e.isActive)

  function saveToast() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const tabStyle = (t: string) => ({
    display: 'flex', alignItems: 'center', gap: '7px',
    padding: '9px 16px', borderRadius: '8px', fontSize: '13px',
    fontWeight: tab === t ? 600 : 400, cursor: 'pointer', border: 'none',
    background: tab === t ? '#15803d' : 'transparent',
    color: tab === t ? '#fff' : '#6b7280',
  })

  const addBtn = (label: string, onClick: () => void) => (
    <button onClick={onClick} style={{ padding: '8px 14px', borderRadius: '8px', background: '#15803d', color: '#fff', border: 'none', fontSize: '12px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
      <Plus size={13} /> {label}
    </button>
  )

  const fieldStyle = { width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' as const }
  const labelStyle = { display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '6px' } as const

  return (
    <>
      <Topbar title="Configuracao Academica" />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        {/* Stats rapidas */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '24px' }}>
          {[
            { label: 'Salas',       value: rooms.length },
            { label: 'Turmas',      value: classes.length },
            { label: 'Disciplinas', value: subjects.length },
            { label: 'Professores', value: professors.length },
          ].map(m => (
            <div key={m.label} style={{ background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #bbf7d0', textAlign: 'center' }}>
              <p style={{ fontSize: '28px', fontWeight: 700, color: '#14532d', margin: '0 0 4px', lineHeight: 1 }}>{m.value}</p>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>{m.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', background: '#fff', padding: '4px', borderRadius: '10px', border: '1px solid #bbf7d0', width: 'fit-content', flexWrap: 'wrap' }}>
          {tabs.map(t => (
            <button key={t.id} style={tabStyle(t.id)} onClick={() => setTab(t.id)}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {saved && (
          <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', fontWeight: 500 }}>
            Alteracoes guardadas com sucesso
          </div>
        )}

        {/* ── ESCOLA ── */}
        {tab === 'school' && (
          <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', border: '1px solid #bbf7d0', maxWidth: '600px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#14532d', margin: '0 0 20px' }}>Dados da instituicao</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {[
                { label: 'Nome da escola',    value: school.name,        type: 'text' },
                { label: 'Ano lectivo activo',value: school.activeYear,  type: 'text' },
                { label: 'Endereco',          value: school.address,     type: 'text' },
                { label: 'Telefone',          value: school.phone,       type: 'text' },
                { label: 'Email',             value: school.email,       type: 'email' },
              ].map(f => (
                <div key={f.label} style={{ gridColumn: f.label === 'Endereco' ? 'span 2' : 'auto' }}>
                  <label style={labelStyle}>{f.label}</label>
                  <input type={f.type} defaultValue={f.value} style={fieldStyle} />
                </div>
              ))}
            </div>
            <button onClick={saveToast} style={{ marginTop: '20px', padding: '10px 24px', borderRadius: '8px', background: '#15803d', color: '#fff', border: 'none', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
              Guardar alteracoes
            </button>
          </div>
        )}

        {/* ── SALAS ── */}
        {tab === 'rooms' && (
          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p style={{ fontSize: '13px', fontWeight: 600, color: '#14532d', margin: 0 }}>{rooms.length} salas registadas</p>
              {addBtn('Nova sala', () => setModal('room'))}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  {['Nome da sala', 'Capacidade maxima', 'Estado', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rooms.map((r, i) => (
                  <tr key={r.id} style={{ borderBottom: i < rooms.length - 1 ? '1px solid #f9fafb' : 'none' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 500, color: '#111827' }}>{r.name}</td>
                    <td style={{ padding: '12px 16px', fontSize: '13px', color: '#374151' }}>{r.capacity} alunos</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ background: '#dcfce7', color: '#166534', fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px' }}>Activa</span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button style={{ background: 'none', border: '1px solid #d1d5db', borderRadius: '6px', padding: '4px 10px', fontSize: '11px', color: '#374151', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Edit2 size={11} /> Editar
                        </button>
                        <button style={{ background: 'none', border: '1px solid #fecaca', borderRadius: '6px', padding: '4px 10px', fontSize: '11px', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── TURMAS ── */}
        {tab === 'classes' && (
          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p style={{ fontSize: '13px', fontWeight: 600, color: '#14532d', margin: 0 }}>{classes.length} turmas registadas</p>
              {addBtn('Nova turma', () => setModal('class'))}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  {['Turma', 'Nivel', 'Turno', 'Sala', 'Vagas', 'Director de turma', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {classes.map((c, i) => {
                  const room = rooms.find(r => r.id === c.roomId)
                  const pct  = Math.round((c.enrolled / c.capacity) * 100)
                  return (
                    <tr key={c.id} style={{ borderBottom: i < classes.length - 1 ? '1px solid #f9fafb' : 'none' }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 600, color: '#14532d' }}>{c.name}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ background: '#f0fdf4', color: '#14532d', fontSize: '11px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px', border: '1px solid #bbf7d0' }}>
                          {c.level}a Classe
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#374151' }}>{shifts[c.shift]}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{room?.name || '—'}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '60px', height: '5px', background: '#f3f4f6', borderRadius: '99px' }}>
                            <div style={{ height: '5px', borderRadius: '99px', background: pct >= 95 ? '#ef4444' : '#16a34a', width: `${pct}%` }} />
                          </div>
                          <span style={{ fontSize: '11px', color: '#6b7280' }}>{c.enrolled}/{c.capacity}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#374151' }}>{c.teacherName}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <button style={{ background: 'none', border: '1px solid #d1d5db', borderRadius: '6px', padding: '4px 10px', fontSize: '11px', color: '#374151', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Edit2 size={11} /> Editar
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ── DISCIPLINAS ── */}
        {tab === 'subjects' && (
          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p style={{ fontSize: '13px', fontWeight: 600, color: '#14532d', margin: 0 }}>{subjects.length} disciplinas registadas</p>
              {addBtn('Nova disciplina', () => setModal('subject'))}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  {['Disciplina', 'Horas semanais', 'Turmas', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {subjects.map((s, i) => (
                  <tr key={s.id} style={{ borderBottom: i < subjects.length - 1 ? '1px solid #f9fafb' : 'none' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 500, color: '#111827' }}>{s.name}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ background: '#dbeafe', color: '#1e40af', fontSize: '11px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px' }}>
                        {s.weeklyHours}h / semana
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>
                      {s.classIds.length} turma{s.classIds.length !== 1 ? 's' : ''}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button style={{ background: 'none', border: '1px solid #d1d5db', borderRadius: '6px', padding: '4px 10px', fontSize: '11px', color: '#374151', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Edit2 size={11} /> Editar
                        </button>
                        <button style={{ background: 'none', border: '1px solid #fecaca', borderRadius: '6px', padding: '4px 10px', fontSize: '11px', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── VINCULOS ── */}
        {tab === 'links' && (
          <div>
            <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', border: '1px solid #bbf7d0', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#14532d', margin: '0 0 16px' }}>Associar professor a disciplina e turma</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '12px', alignItems: 'end' }}>
                <div>
                  <label style={labelStyle}>Professor</label>
                  <select style={fieldStyle}>
                    <option value="">Seleccionar professor...</option>
                    {professors.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Disciplina</label>
                  <select style={fieldStyle}>
                    <option value="">Seleccionar disciplina...</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Turma</label>
                  <select style={fieldStyle}>
                    <option value="">Seleccionar turma...</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <button onClick={saveToast} style={{ padding: '10px 16px', borderRadius: '8px', background: '#15803d', color: '#fff', border: 'none', fontSize: '13px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  Adicionar
                </button>
              </div>
            </div>

            <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
              <div style={{ padding: '16px', borderBottom: '1px solid #f0fdf4' }}>
                <p style={{ fontSize: '13px', fontWeight: 600, color: '#14532d', margin: 0 }}>Vinculos actuais</p>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9fafb' }}>
                    {['Professor', 'Disciplina', 'Turma', 'Horas/semana', ''].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {classes.map((c, i) => {
                    const prof    = professors.find(p => c.teacherName.includes(p.name.split(' ')[1] || p.name))
                    const subject = subjects[i % subjects.length]
                    return (
                      <tr key={c.id} style={{ borderBottom: i < classes.length - 1 ? '1px solid #f9fafb' : 'none' }}
                        onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#15803d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                              {c.teacherName.split(' ').filter((_,i) => i > 0).map(w => w[0]).join('').slice(0,2)}
                            </div>
                            <span style={{ fontSize: '13px', fontWeight: 500 }}>{c.teacherName}</span>
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '12px', color: '#374151' }}>{subject.name}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ background: '#f0fdf4', color: '#14532d', fontSize: '11px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px', border: '1px solid #bbf7d0' }}>{c.name}</span>
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{subject.weeklyHours}h</td>
                        <td style={{ padding: '12px 16px' }}>
                          <button style={{ background: 'none', border: '1px solid #fecaca', borderRadius: '6px', padding: '4px 10px', fontSize: '11px', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Trash2 size={11} /> Remover
                          </button>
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

      {/* Modals */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '460px', padding: '32px', margin: '16px', boxSizing: 'border-box' }}>

            {showModal === 'room' && (
              <>
                <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#14532d', margin: '0 0 24px' }}>Nova sala</h2>
                {[{ label: 'Nome da sala', placeholder: 'Ex: Sala 06' }, { label: 'Capacidade maxima', placeholder: 'Ex: 40' }].map(f => (
                  <div key={f.label} style={{ marginBottom: '16px' }}>
                    <label style={labelStyle}>{f.label}</label>
                    <input type="text" placeholder={f.placeholder} style={fieldStyle} />
                  </div>
                ))}
              </>
            )}

            {showModal === 'class' && (
              <>
                <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#14532d', margin: '0 0 24px' }}>Nova turma</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  {[{ label: 'Nome da turma', placeholder: 'Ex: 8a Classe C' }, { label: 'Nivel', placeholder: 'Ex: 8' }].map(f => (
                    <div key={f.label}>
                      <label style={labelStyle}>{f.label}</label>
                      <input type="text" placeholder={f.placeholder} style={fieldStyle} />
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: '16px', marginBottom: '16px' }}>
                  <label style={labelStyle}>Turno</label>
                  <select style={fieldStyle}>
                    <option value="morning">Manha</option>
                    <option value="afternoon">Tarde</option>
                    <option value="evening">Noite</option>
                  </select>
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={labelStyle}>Sala</label>
                  <select style={fieldStyle}>
                    {rooms.map(r => <option key={r.id} value={r.id}>{r.name} (cap. {r.capacity})</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Capacidade / Vagas</label>
                  <input type="number" placeholder="Ex: 40" style={fieldStyle} />
                </div>
              </>
            )}

            {showModal === 'subject' && (
              <>
                <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#14532d', margin: '0 0 24px' }}>Nova disciplina</h2>
                {[{ label: 'Nome da disciplina', placeholder: 'Ex: Informatica' }, { label: 'Horas semanais', placeholder: 'Ex: 3' }].map(f => (
                  <div key={f.label} style={{ marginBottom: '16px' }}>
                    <label style={labelStyle}>{f.label}</label>
                    <input type="text" placeholder={f.placeholder} style={fieldStyle} />
                  </div>
                ))}
              </>
            )}

            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button onClick={() => setModal(null)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontSize: '13px', cursor: 'pointer' }}>Cancelar</button>
              <button onClick={() => { setModal(null); saveToast() }} style={{ flex: 1, padding: '10px', borderRadius: '8px', background: '#15803d', color: '#fff', border: 'none', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Guardar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}