'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/providers/auth-provider'
import {
  LayoutDashboard, Users, BookOpen, DollarSign,
  UserCog, Settings, Shield, LogOut, GraduationCap,
  FileText, Home
} from 'lucide-react'

const navGroups = [
  {
    section: 'Principal',
    items: [
      { label: 'Dashboard',    href: '/dashboard',      icon: LayoutDashboard, roles: ['admin', 'diretor', 'secretaria', 'professor', 'rh'] },
      { label: 'Portal',       href: '/portal',         icon: Home,            roles: ['pais', 'aluno'] },
    ],
  },
  {
    section: 'Academico',
    items: [
      { label: 'Secretaria',   href: '/secretaria',     icon: Users,           roles: ['admin', 'diretor', 'secretaria'] },
      { label: 'Pedagogico',   href: '/pedagogico',     icon: BookOpen,        roles: ['admin', 'diretor', 'professor'] },
    ],
  },
  {
    section: 'Gestao',
    items: [
      { label: 'Financeiro',   href: '/financeiro',     icon: DollarSign,      roles: ['admin', 'diretor', 'secretaria'] },
      { label: 'RH',           href: '/rh',             icon: UserCog,         roles: ['admin', 'rh'] },
    ],
  },
  {
    section: 'Relatorios',
    items: [
      { label: 'Relatorios',   href: '/relatorios',     icon: FileText,        roles: ['admin', 'diretor'] },
    ],
  },
  {
    section: 'Sistema',
    items: [
      { label: 'Configuracao', href: '/configuracao',   icon: Settings,        roles: ['admin', 'diretor'] },
      { label: 'Utilizadores', href: '/utilizadores',   icon: Shield,          roles: ['admin'] },
    ],
  },
]

const roleLabels: Record<string, string> = {
  admin: 'Administrador',
  diretor: 'Director Escola',
  secretaria: 'Secretaria',
  professor: 'Professor',
  rh: 'Recursos Humanos',
  pais: 'Encarregado',
  aluno: 'Aluno'
}

export function Sidebar() {
  const pathname = usePathname()
  const { profile, signOut, loading } = useAuth()

  if (loading || !profile) return (
    <aside style={{ width: '220px', background: '#15803d', height: '100vh' }} />
  )

  const filteredNav = navGroups.map(group => ({
    ...group,
    items: group.items.filter(item => item.roles.includes(profile.role))
  })).filter(group => group.items.length > 0)

  const initials = profile.nome.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

  return (
    <aside style={{
      width: '220px',
      minWidth: '220px',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      background: '#15803d',
      overflowY: 'auto',
    }}>

      {/* Logo */}
      <div style={{ padding: '16px 16px 14px', borderBottom: '1px solid rgba(255,255,255,0.15)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '34px', height: '34px', background: '#fff',
            borderRadius: '9px', display: 'flex', alignItems: 'center',
            justifyContent: 'center', flexShrink: 0,
          }}>
            <GraduationCap size={18} color="#15803d" />
          </div>
          <div>
            <p style={{ fontSize: '16px', fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '0.05em' }}>EduGest</p>
            <p style={{ fontSize: '9px', color: 'rgba(255,255,255,0.55)', margin: 0, lineHeight: 1.3 }}>
              Sistema de Gestão<br />Escolar Moçambique
            </p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '8px 10px', overflowY: 'auto' }}>
        {filteredNav.map((group) => (
          <div key={group.section}>
            <p style={{
              fontSize: '9px', fontWeight: 600, textTransform: 'uppercase',
              letterSpacing: '0.07em', color: 'rgba(255,255,255,0.4)',
              padding: '12px 8px 4px', margin: 0,
            }}>
              {group.section}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon
              const active = pathname === item.href ||
                (item.href !== '/dashboard' && pathname.startsWith(item.href))
              return (
                <Link key={item.href} href={item.href} style={{
                  display: 'flex', alignItems: 'center', gap: '9px',
                  padding: '8px 10px', borderRadius: '8px', marginBottom: '2px',
                  textDecoration: 'none', fontSize: '13px',
                  fontWeight: active ? 600 : 400,
                  color: active ? '#fff' : 'rgba(255,255,255,0.65)',
                  background: active ? 'rgba(255,255,255,0.18)' : 'transparent',
                }}>
                  <Icon size={15} style={{ flexShrink: 0 }} />
                  <span style={{ flex: 1 }}>{item.label}</span>
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: '10px', borderTop: '1px solid rgba(255,255,255,0.15)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px', padding: '8px 10px', borderRadius: '8px' }}>
          <div style={{
            width: '30px', height: '30px', borderRadius: '50%',
            background: 'rgba(255,255,255,0.25)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            fontSize: '11px', fontWeight: 600, color: '#fff', flexShrink: 0,
            overflow: 'hidden'
          }}>
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : initials}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: '12px', fontWeight: 500, color: '#fff', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {profile.nome}
            </p>
            <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', margin: 0 }}>
              {roleLabels[profile.role] || profile.role}
            </p>
          </div>
          <button
            onClick={signOut}
            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center' }}
          >
            <LogOut size={13} color="rgba(255,255,255,0.4)" />
          </button>
        </div>
      </div>
    </aside>
  )
}