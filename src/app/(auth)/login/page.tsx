'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { GraduationCap } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError) {
      setError('Email ou palavra-passe incorretos')
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: '#f0fdf4',
    }}>
      <div style={{ width: '100%', maxWidth: '400px', padding: '0 16px' }}>
        <div style={{
          background: '#fff', borderRadius: '16px',
          padding: '40px 32px', border: '1px solid #bbf7d0',
        }}>

          {/* Logo */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '32px' }}>
            <div style={{
              width: '56px', height: '56px', borderRadius: '14px',
              background: '#15803d', display: 'flex', alignItems: 'center',
              justifyContent: 'center', marginBottom: '14px',
            }}>
              <GraduationCap size={28} color="#fff" />
            </div>
            <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#14532d', margin: '0 0 4px', letterSpacing: '0.06em' }}>
              CADA
            </h1>
            <p style={{ fontSize: '11px', color: '#6b7280', margin: '0 0 2px', textAlign: 'center', lineHeight: 1.4 }}>
              Centro de Apoio e Desenvolvimento da Aprendizagem
            </p>
            <div style={{ width: '40px', height: '2px', background: '#15803d', borderRadius: '99px', margin: '10px 0 0' }} />
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: '#fee2e2', color: '#991b1b', padding: '10px 14px',
              borderRadius: '8px', fontSize: '12px', marginBottom: '16px',
              border: '1px solid #fecaca',
            }}>
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@cada.edu.mz"
                required
                style={{
                  width: '100%', padding: '10px 12px', borderRadius: '8px',
                  border: '1px solid #bbf7d0', background: '#f9fafb',
                  fontSize: '13px', outline: 'none', boxSizing: 'border-box' as const,
                }}
              />
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>
                Palavra-passe
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                style={{
                  width: '100%', padding: '10px 12px', borderRadius: '8px',
                  border: '1px solid #bbf7d0', background: '#f9fafb',
                  fontSize: '13px', outline: 'none', boxSizing: 'border-box' as const,
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '12px', borderRadius: '8px',
                background: loading ? '#86efac' : '#15803d',
                color: '#fff', fontSize: '13px', fontWeight: 600,
                border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                boxSizing: 'border-box' as const, transition: 'background 0.2s',
              }}
            >
              {loading ? 'A entrar...' : 'Entrar no sistema'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '11px', color: '#9ca3af', marginTop: '24px', marginBottom: 0 }}>
            EduGest © 2026 — Sistema de Gestão Escolar
          </p>
        </div>
      </div>
    </div>
  )
}