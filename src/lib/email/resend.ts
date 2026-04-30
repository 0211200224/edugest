import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = process.env.RESEND_FROM_EMAIL || 'EduGest <noreply@edugest-ten.vercel.app>'

export async function sendEmail(to: string, subject: string, html: string) {
  if (!process.env.RESEND_API_KEY) {
    console.log('[Email] Resend not configured, skipping:', { to, subject })
    return null
  }

  try {
    const { data, error } = await resend.emails.send({
      from: FROM, to, subject, html,
    })
    if (error) console.error('[Email] Error:', error)
    return data
  } catch (err) {
    console.error('[Email] Failed:', err)
    return null
  }
}

export async function sendBoletimEmail(
  parentEmail: string,
  alunoNome: string,
  trimestre: string,
  notas: { disciplina: string; nt: number | null }[]
) {
  const notasHtml = notas.map(n =>
    `<tr><td style="padding:8px;border-bottom:1px solid #e5e7eb">${n.disciplina}</td>
     <td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:600;color:${(n.nt || 0) >= 10 ? '#16a34a' : '#dc2626'}">${n.nt ?? '—'}</td></tr>`
  ).join('')

  const html = `
    <div style="font-family:system-ui;max-width:600px;margin:0 auto;padding:24px">
      <div style="background:#15803d;color:#fff;padding:20px;border-radius:12px 12px 0 0;text-align:center">
        <h1 style="margin:0;font-size:20px">📚 Boletim de Notas</h1>
        <p style="margin:4px 0 0;opacity:0.8;font-size:13px">CADA — EduGest</p>
      </div>
      <div style="background:#fff;padding:24px;border:1px solid #e5e7eb;border-top:0;border-radius:0 0 12px 12px">
        <p style="color:#374151;font-size:14px">Estimado(a) Encarregado(a),</p>
        <p style="color:#374151;font-size:14px">Segue o boletim de notas do(a) <strong>${alunoNome}</strong> referente ao <strong>${trimestre}</strong>:</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:13px">
          <thead><tr style="background:#f9fafb">
            <th style="padding:10px;text-align:left;color:#6b7280;font-size:11px;text-transform:uppercase">Disciplina</th>
            <th style="padding:10px;text-align:left;color:#6b7280;font-size:11px;text-transform:uppercase">Nota Trimestral</th>
          </tr></thead>
          <tbody>${notasHtml}</tbody>
        </table>
        <p style="color:#6b7280;font-size:12px;margin-top:20px">Este email foi gerado automaticamente pelo sistema EduGest.</p>
      </div>
    </div>`

  return sendEmail(parentEmail, `Boletim ${trimestre} — ${alunoNome}`, html)
}

export async function sendFaturaEmail(
  email: string,
  alunoNome: string,
  valor: number,
  metodo: string
) {
  const html = `
    <div style="font-family:system-ui;max-width:600px;margin:0 auto;padding:24px">
      <div style="background:#15803d;color:#fff;padding:20px;border-radius:12px 12px 0 0;text-align:center">
        <h1 style="margin:0;font-size:20px">✅ Pagamento Confirmado</h1>
      </div>
      <div style="background:#fff;padding:24px;border:1px solid #e5e7eb;border-top:0;border-radius:0 0 12px 12px">
        <p style="color:#374151;font-size:14px">O pagamento de <strong>${valor.toFixed(2)} MT</strong> referente a <strong>${alunoNome}</strong> foi registado com sucesso.</p>
        <p style="color:#6b7280;font-size:13px">Método: ${metodo}</p>
        <p style="color:#6b7280;font-size:12px;margin-top:20px">EduGest — CADA</p>
      </div>
    </div>`

  return sendEmail(email, `Pagamento confirmado — ${alunoNome}`, html)
}

export async function sendAlertaNotaEmail(
  parentEmail: string,
  alunoNome: string,
  disciplina: string,
  nota: number
) {
  const html = `
    <div style="font-family:system-ui;max-width:600px;margin:0 auto;padding:24px">
      <div style="background:#dc2626;color:#fff;padding:20px;border-radius:12px 12px 0 0;text-align:center">
        <h1 style="margin:0;font-size:20px">⚠️ Alerta de Nota Baixa</h1>
      </div>
      <div style="background:#fff;padding:24px;border:1px solid #e5e7eb;border-top:0;border-radius:0 0 12px 12px">
        <p style="color:#374151;font-size:14px">O(a) aluno(a) <strong>${alunoNome}</strong> obteve nota <strong style="color:#dc2626">${nota}</strong> na disciplina de <strong>${disciplina}</strong>.</p>
        <p style="color:#374151;font-size:14px">A nota mínima de aprovação é <strong>10 valores</strong>. Recomendamos acompanhamento.</p>
        <p style="color:#6b7280;font-size:12px;margin-top:20px">EduGest — CADA</p>
      </div>
    </div>`

  return sendEmail(parentEmail, `Alerta: nota baixa — ${alunoNome} (${disciplina})`, html)
}
