'use client'

import { useState } from 'react'
import { Topbar } from '@/components/layout/topbar'
import { Plus, Search, Shield, ShieldOff, Eye, EyeOff, Key } from 'lucide-react'

type Role = 'admin' | 'director' | 'secretary' | 'teacher' | 'hr'

type SystemUser = {
  id: string
  name: string
  email: string
  role: Role
  isActive: boolean
  lastAccess: string
  avatarInitials: string
  avatarColor: string
}

const roleConfig: Record<Role, { label: string; bg: string; color: string; modules: string[] }> = {
  admin:     { label: 'Administrador', bg: '#fee2e2', color: '#991b1b',  modules: ['Tudo'] },
  director:  { label: 'Director',      bg: '#ede9fe', color: '#5b21b6',  modules: ['Dashboard', 'Configuracao', 'Relatorios'] },
  secretary: { label: 'Secretaria',    bg: '#dbeafe', color: '#1e40af',  modules: ['Secretaria', 'Financeiro'] },
  teacher:   { label: 'Professor',     bg: '#dcfce7', color: '#166534',  modules: ['Pedagogico (suas turmas)'] },
  hr:        { label: 'RH',            bg: '#fef9c3', color: '#854d0e',  modules: ['RH'] },
}

const mockUsers: SystemUser[] = [
  { id: 'u1', name: 'Administrador',    email: 'admin@esn.edu.mz',       role: 'admin',     isActive: true,  lastAccess: '2026-03-22T09:00:00', avatarInitials: 'AD', avatarColor: '#ef4444' },
  { id: 'u2', name: 'Carlos Mendes',    email: 'director@esn.edu.mz',    role: 'director',  isActive: true,  lastAccess: '2026-03-22T08:30:00', avatarInitials: 'CM', avatarColor: '#7c3aed' },
  { id: 'u3', name: 'Fatima Sousa',     email: 'secretaria@esn.edu.mz',  role: 'secretary', isActive: true,  lastAccess: '2026-03-22T09:14:00', avatarInitials: 'FS', avatarColor: '#2563eb' },
  { id: 'u4', name: 'Antonio Silva',    email: 'asilva@esn.edu.mz',      role: 'teacher',   isActive: true,  lastAccess: '2026-03-21T14:00:00', avatarInitials: 'AS', avatarColor: '#16a34a' },
  { id: 'u5', name: 'Maria Costa',      email: 'mcosta@esn.edu.mz',      role: 'teacher',   isActive: true,  lastAccess: '2026-03-21T11:30:00', avatarInitials: 'MC', avatarColor: '#0891b2' },
  { id: 'u6', name: 'Joao Ferreira',    email: 'jferreira@esn.edu.mz',   role: 'teacher',   isActive: true,  lastAccess: '2026-03-20T16:00:00', avatarInitials: 'JF', avatarColor: '#d97706' },
  { id: 'u7', name: 'Pedro Alves',      email: 'rh@esn.edu.mz',          role: 'hr',        isActive: true,  lastAccess: '2026-03-19T10:00:00', avatarInitials: 'PA', avatarColor: '#ca8a04' },
  { id: 'u8', name: 'Sofia Mendes',     email: 'smendes@esn.edu.mz',     role: 'teacher',   isActive: false, lastAccess: '2026-02-15T09:00:00', avatarInitials: 'SM', avatarColor: '#64748b' },
]

export default function UtilizadoresPage() {
  const [users, setUsers]         = useState<SystemUser[]>(mockUsers)
  const [search, setSearch]       = useState('')
  const [filterRole, setRole]     = useState<Role | 'all'>('all')
  const [showModal, setModal]     = useState(false)
  const [showPass, setShowPass]   = useState(false)
  const [selectedUser, setSelected] = useState<SystemUser | null>(null)
  const [tab, setTab]             = useState<'users' | 'roles'>('users')

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    const matchRole = filterRole === 'all' || u.role === filterRole
    return matchSearch && matchRole
  })

  function toggleActive(id: string) {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, isActive: !u.isActive } : u))
  }

  function formatAccess(ts: string) {
    const d = new Date(ts)
    return new Intl.DateTimeFormat('pt-PT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(d)
  }

  const tabStyle = (t: string) => ({
    padding: '8px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 500,
    cursor: 'pointer', border: 'none',
    background: tab === t ? '#15803d' : 'transparent',
    color: tab === t ? '#fff' : '#6b7280',
  })

  const fieldStyle = { width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' as const }
  const labelStyle = { display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '6px' } as const

  return (
    <>
      <Topbar title="Utilizadores" action={{ label: '+ Nova conta', onClick: () => { setSelected(null); setModal(true) } }} />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '12px', marginBottom: '20px' }}>
          {[
            { label: 'Total',        value: users.length,                                           color: '#14532d' },
            { label: 'Activos',      value: users.filter(u => u.isActive).length,                   color: '#16a34a' },
            { label: 'Professores',  value: users.filter(u => u.role === 'teacher').length,         color: '#0891b2' },
            { label: 'Secretaria',   value: users.filter(u => u.role === 'secretary').length,       color: '#2563eb' },
            { label: 'Inactivos',    value: users.filter(u => !u.isActive).length,                  color: '#9ca3af' },
          ].map(m => (
            <div key={m.label} style={{ background: '#fff', borderRadius: '12px', padding: '14px 16px', border: '1px solid #bbf7d0', textAlign: 'center' }}>
              <p style={{ fontSize: '24px', fontWeight: 700, color: m.color, margin: '0 0 4px', lineHeight: 1 }}>{m.value}</p>
              <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{m.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', background: '#fff', padding: '4px', borderRadius: '10px', border: '1px solid #bbf7d0', width: 'fit-content' }}>
          <button style={tabStyle('users')} onClick={() => setTab('users')}>Contas de acesso</button>
          <button style={tabStyle('roles')} onClick={() => setTab('roles')}>Papeis e permissoes</button>
        </div>

        {/* Tab Utilizadores */}
        {tab === 'users' && (
          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #bbf7d0', overflow: 'hidden' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #f0fdf4', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
                <Search size={14} color="#9ca3af" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar utilizador..."
                  style={{ width: '100%', padding: '8px 12px 8px 32px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' as const }} />
              </div>
              <select value={filterRole} onChange={e => setRole(e.target.value as Role | 'all')}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f9fafb', fontSize: '13px', outline: 'none', color: '#374151' }}>
                <option value="all">Todos os papeis</option>
                {Object.entries(roleConfig).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
              <span style={{ fontSize: '12px', color: '#9ca3af' }}>{filtered.length} utilizadores</span>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  {['Utilizador', 'Email', 'Papel', 'Ultimo acesso', 'Estado', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => {
                  const rc = roleConfig[u.role]
                  return (
                    <tr key={u.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid #f9fafb' : 'none', opacity: u.isActive ? 1 : 0.6 }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: u.isActive ? u.avatarColor : '#9ca3af', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                            {u.avatarInitials}
                          </div>
                          <span style={{ fontSize: '13px', fontWeight: 500, color: '#111827' }}>{u.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>{u.email}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ background: rc.bg, color: rc.color, fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px' }}>{rc.label}</span>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: '#9ca3af' }}>{formatAccess(u.lastAccess)}</td>
                      <td style={{ padding: '12px 16px' }}>
                        {u.isActive ? (
                          <span style={{ background: '#dcfce7', color: '#166534', fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            <Shield size={9} /> Activo
                          </span>
                        ) : (
                          <span style={{ background: '#f3f4f6', color: '#6b7280', fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '99px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            <ShieldOff size={9} /> Bloqueado
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            onClick={() => { setSelected(u); setModal(true) }}
                            style={{ background: 'none', border: '1px solid #d1d5db', borderRadius: '6px', padding: '4px 8px', fontSize: '11px', color: '#374151', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}>
                            <Key size={11} /> Reset senha
                          </button>
                          <button
                            onClick={() => toggleActive(u.id)}
                            style={{ background: 'none', border: `1px solid ${u.isActive ? '#fecaca' : '#bbf7d0'}`, borderRadius: '6px', padding: '4px 8px', fontSize: '11px', color: u.isActive ? '#dc2626' : '#16a34a', cursor: 'pointer' }}>
                            {u.isActive ? 'Bloquear' : 'Activar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab Papeis */}
        {tab === 'roles' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '16px' }}>
            {Object.entries(roleConfig).map(([key, rc]) => (
              <div key={key} style={{ background: '#fff', borderRadius: '12px', padding: '20px', border: '1px solid #bbf7d0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <span style={{ background: rc.bg, color: rc.color, fontSize: '12px', fontWeight: 600, padding: '4px 10px', borderRadius: '99px', display: 'inline-block', marginBottom: '8px' }}>{rc.label}</span>
                    <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>
                      {users.filter(u => u.role === key as Role).length} utilizador{users.filter(u => u.role === key as Role).length !== 1 ? 'es' : ''}
                    </p>
                  </div>
                </div>
                <div>
                  <p style={{ fontSize: '11px', fontWeight: 600, color: '#374151', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Acesso a modulos:</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {rc.modules.map(m => (
                      <span key={m} style={{ background: '#f0fdf4', color: '#14532d', fontSize: '11px', fontWeight: 500, padding: '3px 8px', borderRadius: '99px', border: '1px solid #bbf7d0' }}>
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal nova conta / reset senha */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '460px', padding: '32px', margin: '16px', boxSizing: 'border-box' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#14532d', margin: '0 0 24px' }}>
              {selectedUser ? `Reset senha — ${selectedUser.name}` : 'Nova conta de acesso'}
            </h2>

            {!selectedUser && (
              <>
                <div style={{ marginBottom: '16px' }}>
                  <label style={labelStyle}>Nome completo</label>
                  <input type="text" placeholder="Ex: Ana Joaquim" style={fieldStyle} />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={labelStyle}>Email</label>
                  <input type="email" placeholder="Ex: ana@esn.edu.mz" style={fieldStyle} />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={labelStyle}>Papel no sistema</label>
                  <select style={fieldStyle}>
                    {Object.entries(roleConfig).map(([k, v]) => (
                      <option key={k} value={k}>{v.label} — acesso a: {v.modules.join(', ')}</option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div style={{ marginBottom: '24px' }}>
              <label style={labelStyle}>{selectedUser ? 'Nova palavra-passe' : 'Palavra-passe inicial'}</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Minimo 8 caracteres"
                  style={{ ...fieldStyle, paddingRight: '40px' }}
                />
                <button onClick={() => setShowPass(p => !p)} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => { setModal(false); setSelected(null) }} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontSize: '13px', cursor: 'pointer' }}>
                Cancelar
              </button>
              <button onClick={() => { setModal(false); setSelected(null) }} style={{ flex: 1, padding: '10px', borderRadius: '8px', background: '#15803d', color: '#fff', border: 'none', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                {selectedUser ? 'Confirmar reset' : 'Criar conta'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}