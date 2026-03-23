'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { currentUser } from '@/lib/mock-data'
import {
  LayoutDashboard, Users, BookOpen, DollarSign,
  UserCog, Settings, Shield, LogOut, GraduationCap,
} from 'lucide-react'

const nav = [
  {
    section: 'Principal',
    items: [
      { label: 'Dashboard',    href: '/dashboard',      icon: LayoutDashboard },
    ],
  },
  {
    section: 'Academico',
    items: [
      { label: 'Secretaria',   href: '/secretaria',   icon: Users },
      { label: 'Pedagogico',   href: '/pedagogico',   icon: BookOpen },
    ],
  },
  {
    section: 'Gestao',
    items: [
      { label: 'Financeiro',   href: '/financeiro',   icon: DollarSign, badge: 23 },
      { label: 'RH',           href: '/rh',           icon: UserCog },
    ],
  },
  {
    section: 'Sistema',
    items: [
      { label: 'Configuracao', href: '/configuracao', icon: Settings },
      { label: 'Utilizadores', href: '/utilizadores', icon: Shield },
    ],
  },
]

export function Sidebar() {
  const pathname = usePathname()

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
            <p style={{ fontSize: '16px', fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '0.05em' }}>CADA</p>
            <p style={{ fontSize: '9px', color: 'rgba(255,255,255,0.55)', margin: 0, lineHeight: 1.3 }}>
              Centro de Apoio e<br />Desenvolvimento da Aprendizagem
            </p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '8px 10px', overflowY: 'auto' }}>
        {nav.map((group) => (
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
                  {item.badge && (
                    <span style={{
                      fontSize: '9px', fontWeight: 700, padding: '2px 6px',
                      borderRadius: '99px', background: '#ef4444', color: '#fff',
                    }}>
                      {item.badge}
                    </span>
                  )}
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
          }}>
            {currentUser.avatarInitials}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: '12px', fontWeight: 500, color: '#fff', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentUser.name}
            </p>
            <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', margin: 0 }}>Acesso total</p>
          </div>
          <LogOut size={13} color="rgba(255,255,255,0.4)" />
        </div>
      </div>
    </aside>
  )
}