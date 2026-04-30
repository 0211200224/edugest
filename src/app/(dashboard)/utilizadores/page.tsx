'use client'

import { useState } from 'react'
import { Topbar } from '@/components/layout/topbar'
import { useUsers, useCreateUser, useToggleUserActive } from '@/lib/queries/hooks'
import { Plus, Search, Shield, ShieldOff, Eye, EyeOff, Key, Loader2, UserCircle, Mail, Lock, X, CheckCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatDate } from '@/lib/utils'

type Role = 'admin' | 'director' | 'secretary' | 'teacher' | 'hr'

const roleConfig: Record<Role, { label: string; bg: string; color: string; modules: string[] }> = {
  admin:     { label: 'Administrador', bg: '#fee2e2', color: '#991b1b',  modules: ['Controlo Total'] },
  director:  { label: 'Director',      bg: '#ede9fe', color: '#5b21b6',  modules: ['Dashboard', 'Configuração', 'Relatórios'] },
  secretary: { label: 'Secretaria',    bg: '#dbeafe', color: '#1e40af',  modules: ['Alunos', 'Financeiro'] },
  teacher:   { label: 'Professor',     bg: '#dcfce7', color: '#166534',  modules: ['Lançamento de Notas', 'Assiduidade'] },
  hr:        { label: 'RH',            bg: '#fef9c3', color: '#854d0e',  modules: ['Funcionários', 'Folhas de Pagamento'] },
}

export default function UtilizadoresPage() {
  const { data: users, isLoading: loadingUsers } = useUsers()
  const [search, setSearch] = useState('')
  const [filterRole, setRole] = useState<Role | 'all'>('all')
  const [showModal, setModal] = useState(false)
  const [selectedUser, setSelected] = useState<any | null>(null)
  const [tab, setTab] = useState<'users' | 'roles'>('users')

  const toggleActiveMutation = useToggleUserActive()

  const filtered = users?.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    const matchRole = filterRole === 'all' || u.role === filterRole
    return matchSearch && matchRole
  })

  const tabStyle = (t: string) => ({
    padding: '10px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 700,
    cursor: 'pointer', border: 'none', transition: 'all 0.2s',
    background: tab === t ? '#15803d' : 'transparent',
    color: tab === t ? '#fff' : '#6b7280',
  })

  return (
    <>
      <Topbar title="Utilizadores & Segurança" action={{ label: 'Novo Utilizador', onClick: () => { setSelected(null); setModal(true) } }} />
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f0fdf4' }}>

        {/* Dynamic Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '24px' }}>
          {[
            { label: 'Total de Contas', value: users?.length ?? 0, color: '#14532d' },
            { label: 'Sessões Activas', value: users?.filter(u => u.activo).length ?? 0, color: '#16a34a' },
            { label: 'Docentes', value: users?.filter(u => u.role === 'teacher').length ?? 0, color: '#0891b2' },
            { label: 'Bloqueados', value: users?.filter(u => !u.activo).length ?? 0, color: '#dc2626' },
          ].map(m => (
            <motion.div 
              key={m.label} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ background: '#fff', borderRadius: '16px', padding: '20px', border: '1px solid #bbf7d0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}
            >
              <p style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', margin: '0 0 8px', textTransform: 'uppercase' }}>{m.label}</p>
              <p style={{ fontSize: '28px', fontWeight: 800, color: m.color, margin: 0, lineHeight: 1 }}>{m.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', background: '#fff', padding: '4px', borderRadius: '12px', border: '1px solid #bbf7d0', width: 'fit-content' }}>
          <button style={tabStyle('users')} onClick={() => setTab('users')}>Contas de Acesso</button>
          <button style={tabStyle('roles')} onClick={() => setTab('roles')}>Privilégios & Papéis</button>
        </div>

        {/* Tab Utilizadores */}
        {tab === 'users' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ background: '#fff', borderRadius: '20px', border: '1px solid #bbf7d0', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
          >
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0fdf4', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', background: '#f9fafb' }}>
              <div style={{ flex: 1, minWidth: '250px', position: 'relative' }}>
                <Search size={16} color="#9ca3af" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar por nome ou email..."
                  style={{ width: '100%', padding: '10px 12px 10px 40px', borderRadius: '10px', border: '1px solid #e5e7eb', background: '#fff', fontSize: '14px', outline: 'none' }} />
              </div>
              <select value={filterRole} onChange={e => setRole(e.target.value as Role | 'all')}
                style={{ padding: '10px 16px', borderRadius: '10px', border: '1px solid #e5e7eb', background: '#fff', fontSize: '14px', outline: 'none', color: '#374151', cursor: 'pointer' }}>
                <option value="all">Todos os Níveis</option>
                {Object.entries(roleConfig).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#fff' }}>
                  {['Identidade', 'Papel', 'Último Acesso', 'Estado', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '14px 24px', fontSize: '11px', fontWeight: 800, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #f0fdf4', letterSpacing: '0.05em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loadingUsers ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={`skel-u-${i}`}><td colSpan={5} style={{ padding: '24px' }}><div style={{ height: '24px', background: '#f3f4f6', borderRadius: '6px', animation: 'pulse 2s infinite' }} /></td></tr>
                  ))
                ) : (
                  filtered?.map((u, i) => {
                    const rc = roleConfig[u.role as Role] || roleConfig.teacher
                    return (
                      <motion.tr 
                        key={u.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        whileHover={{ backgroundColor: '#f9fafb' }}
                        style={{ borderBottom: i < (filtered?.length ?? 0) - 1 ? '1px solid #f9fafb' : 'none', opacity: u.activo ? 1 : 0.5 }}
                      >
                        <td style={{ padding: '16px 24px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: u.activo ? '#15803d' : '#9ca3af', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 800, color: '#fff' }}>
                              {u.name[0]}
                            </div>
                            <div>
                              <p style={{ fontSize: '14px', fontWeight: 700, color: '#111827', margin: 0 }}>{u.name}</p>
                              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '16px 24px' }}>
                          <span style={{ background: rc.bg, color: rc.color, fontSize: '10px', fontWeight: 800, padding: '4px 10px', borderRadius: '99px', textTransform: 'uppercase' }}>{rc.label}</span>
                        </td>
                        <td style={{ padding: '16px 24px', fontSize: '13px', color: '#6b7280' }}>
                          {u.ultimo_acesso ? formatDate(u.ultimo_acesso) : 'Nunca acedeu'}
                        </td>
                        <td style={{ padding: '16px 24px' }}>
                          {u.activo ? (
                            <span style={{ color: '#16a34a', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}><Shield size={14} /> Activo</span>
                          ) : (
                            <span style={{ color: '#dc2626', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}><ShieldOff size={14} /> Bloqueado</span>
                          )}
                        </td>
                        <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button onClick={() => { setSelected(u); setModal(true) }} style={actionBtnStyle} title="Alterar Senha"><Key size={14} /></button>
                            <button 
                              disabled={toggleActiveMutation.isPending}
                              onClick={() => toggleActiveMutation.mutate({ userId: u.id, activo: !u.activo })}
                              style={{ ...actionBtnStyle, color: u.activo ? '#dc2626' : '#16a34a', borderColor: u.activo ? '#fecaca' : '#bbf7d0' }}
                            >
                              {toggleActiveMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : (u.activo ? <Lock size={14} /> : <Shield size={14} />)}
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </motion.div>
        )}

        {/* Tab Roles */}
        {tab === 'roles' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
            {Object.entries(roleConfig).map(([key, rc]) => (
              <div key={key} style={{ background: '#fff', borderRadius: '20px', padding: '24px', border: '1px solid #bbf7d0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <span style={{ background: rc.bg, color: rc.color, fontSize: '13px', fontWeight: 800, padding: '6px 14px', borderRadius: '12px', textTransform: 'uppercase' }}>{rc.label}</span>
                  <div style={{ width: '40px', height: '40px', background: '#f9fafb', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Shield size={20} color={rc.color} />
                  </div>
                </div>
                <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '20px' }}>Privilégios de acesso concedidos a este nível de utilizador.</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {rc.modules.map(m => (
                    <span key={m} style={{ background: '#f0fdf4', color: '#14532d', fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '99px', border: '1px solid #bbf7d0' }}>{m}</span>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </main>

      {/* Modal User Form */}
      <AnimatePresence>
        {showModal && (
          <div style={modalOverlayStyle}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} style={modalContentStyle}>
              <div style={{ padding: '24px 32px', borderBottom: '1px solid #f0fdf4', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#14532d', margin: 0 }}>
                  {selectedUser ? `Segurança: ${selectedUser.name}` : 'Novo Utilizador do Sistema'}
                </h2>
                <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
              </div>

              <div style={{ padding: '32px' }}>
                {selectedUser ? (
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '24px' }}>Redefinir as credenciais de acesso para este utilizador.</p>
                    <div style={{ marginBottom: '20px' }}>
                      <label style={labelStyle}>Nova Palavra-passe</label>
                      <input type="password" placeholder="Mínimo 8 caracteres" style={fieldStyle} />
                    </div>
                    <button style={{ width: '100%', padding: '12px', borderRadius: '10px', background: '#15803d', color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer' }}>Actualizar Credenciais</button>
                  </div>
                ) : (
                  <NewUserForm onCancel={() => setModal(false)} />
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}

function NewUserForm({ onCancel }: { onCancel: () => void }) {
  const [formData, setFormData] = useState({ name: '', email: '', role: 'teacher', password: '' })
  const createMutation = useCreateUser()

  const handleSubmit = async (e: any) => {
    e.preventDefault()
    try {
      await createMutation.mutateAsync(formData)
      onCancel()
    } catch (err: any) {
      alert(err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ marginBottom: '16px' }}>
        <label style={labelStyle}>Nome Completo</label>
        <div style={{ position: 'relative' }}>
          <UserCircle size={18} color="#9ca3af" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input required value={formData.name} onChange={e => setFormData(d => ({ ...d, name: e.target.value }))} placeholder="Ex: Ana Joaquim" style={{ ...fieldStyle, paddingLeft: '40px' }} />
        </div>
      </div>
      <div style={{ marginBottom: '16px' }}>
        <label style={labelStyle}>Email de Acesso</label>
        <div style={{ position: 'relative' }}>
          <Mail size={18} color="#9ca3af" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input required type="email" value={formData.email} onChange={e => setFormData(d => ({ ...d, email: e.target.value }))} placeholder="Ex: ana@esn.edu.mz" style={{ ...fieldStyle, paddingLeft: '40px' }} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        <div>
          <label style={labelStyle}>Nível de Acesso</label>
          <select value={formData.role} onChange={e => setFormData(d => ({ ...d, role: e.target.value }))} style={fieldStyle}>
            {Object.entries(roleConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Palavra-passe</label>
          <div style={{ position: 'relative' }}>
            <Lock size={18} color="#9ca3af" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input required type="password" value={formData.password} onChange={e => setFormData(d => ({ ...d, password: e.target.value }))} placeholder="••••••••" style={{ ...fieldStyle, paddingLeft: '40px' }} />
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '12px' }}>
        <button type="button" onClick={onCancel} style={{ flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #e5e7eb', background: '#fff', fontWeight: 700, cursor: 'pointer' }}>Cancelar</button>
        <button disabled={createMutation.isPending} type="submit" style={{ flex: 1, padding: '12px', borderRadius: '10px', background: '#15803d', color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer' }}>
          {createMutation.isPending ? <Loader2 size={18} className="animate-spin" /> : 'Criar Conta'}
        </button>
      </div>
    </form>
  )
}

const fieldStyle = { width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e5e7eb', background: '#f9fafb', fontSize: '14px', outline: 'none', boxSizing: 'border-box' as const }
const labelStyle = { display: 'block', fontSize: '11px', fontWeight: 800, color: '#374151', marginBottom: '8px', textTransform: 'uppercase' as const, letterSpacing: '0.05em' }
const actionBtnStyle = { background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#374151', cursor: 'pointer', transition: 'all 0.2s' } as const
const modalOverlayStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px' } as const
const modalContentStyle = { background: '#fff', borderRadius: '24px', width: '100%', maxWidth: '500px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' } as const
