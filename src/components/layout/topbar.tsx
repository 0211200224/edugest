import { Bell, Loader2 } from 'lucide-react'

interface TopbarProps {
  title: string
  action?: { label: string; onClick?: () => void; loading?: boolean; disabled?: boolean }
}

export function Topbar({ title, action }: TopbarProps) {
  const today = new Intl.DateTimeFormat('pt-PT', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date())
  const todayFormatted = today.charAt(0).toUpperCase() + today.slice(1)

  return (
    <header style={{
      height: '52px', flexShrink: 0, display: 'flex',
      alignItems: 'center', justifyContent: 'space-between',
      padding: '0 24px', background: '#fff',
      borderBottom: '1px solid #d1fae5',
    }}>
      <h1 style={{ fontSize: '16px', fontWeight: 600, color: '#14532d', margin: 0 }}>
        {title}
      </h1>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ fontSize: '12px', color: '#9ca3af' }}>{todayFormatted}</span>
        <button style={{
          width: '32px', height: '32px', borderRadius: '8px',
          border: '1px solid #bbf7d0', background: '#f0fdf4',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', position: 'relative',
        }}>
          <Bell size={14} color="#6b7280" />
          <span style={{
            position: 'absolute', top: '6px', right: '7px',
            width: '6px', height: '6px', borderRadius: '50%',
            background: '#ef4444', border: '1.5px solid #fff',
          }} />
        </button>
        {action && (
          <button 
            disabled={action.disabled || action.loading}
            onClick={action.onClick} 
            style={{
              padding: '7px 14px', borderRadius: '8px', border: 'none',
              background: '#15803d', color: '#fff', fontSize: '12px',
              fontWeight: 500, cursor: action.disabled || action.loading ? 'not-allowed' : 'pointer',
              opacity: action.disabled || action.loading ? 0.7 : 1,
              display: 'flex', alignItems: 'center', gap: '8px'
            }}
          >
            {action.loading && <Loader2 size={14} className="animate-spin" />}
            {action.label}
          </button>
        )}
      </div>
    </header>
  )
}