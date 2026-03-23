import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-MZ', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value) + ' MT'
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  }).format(new Date(dateStr))
}

export function formatDateTime(dateStr: string): string {
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit', month: '2-digit',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(dateStr))
}

export function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
}

// Sistema de avaliacao mocambicano (0-20)
// Nota trimestral = (MAC + AS + AS) / 3
// MAC = media das avaliacoes continuas (AC1, AC2, AC3)
// AS = Avaliacao Sistematica (Prova Provincial)
export function calcMAC(ac1: number | null, ac2: number | null, ac3: number | null): number | null {
  const vals = [ac1, ac2, ac3].filter((v): v is number => v !== null)
  if (vals.length === 0) return null
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10
}

export function calcNotaTrimestral(mac: number | null, as_: number | null): number | null {
  if (mac === null || as_ === null) return null
  return Math.round(((mac + as_ + as_) / 3) * 10) / 10
}

export function calcNotaFinal(t1: number | null, t2: number | null, t3: number | null): number | null {
  const vals = [t1, t2, t3].filter((v): v is number => v !== null)
  if (vals.length === 0) return null
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10
}

export function getSituacao(nota: number | null): 'aprovado' | 'exame' | 'reprovado' | null {
  if (nota === null) return null
  if (nota >= 10) return 'aprovado'
  if (nota >= 8)  return 'exame'
  return 'reprovado'
}