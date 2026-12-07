import nodemailer from "nodemailer";

// Envio de e-mails do servidor via SMTP (ex.: e-mail da Hostinger: smtp.hostinger.com, porta 465).
// Configure no .env.local / variáveis de ambiente do servidor:
//   SMTP_HOST, SMTP_PORT (padrão 465), SMTP_SECURE (padrão: true na porta 465), SMTP_USER, SMTP_PASS,
//   SMTP_FROM (opcional; padrão "GRAN7 HELP <SMTP_USER>").

function smtpConfig() {
  const host = (process.env.SMTP_HOST || "").trim();
  const user = (process.env.SMTP_USER || "").trim();
  const pass = process.env.SMTP_PASS || "";
  const port = Number(process.env.SMTP_PORT) || 465;
  const secureEnv = (process.env.SMTP_SECURE || "").trim().toLowerCase();
  const secure = secureEnv ? secureEnv === "true" || secureEnv === "1" : port === 465;
  const from = (process.env.SMTP_FROM || "").trim() || (user ? `GRAN7 HELP <${user}>` : "");
  return { host, user, pass, port, secure, from };
}

export function isMailConfigured(): boolean {
  const { host, user, pass } = smtpConfig();
  return !!(host && user && pass);
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}

/** Envia o código de confirmação da redefinição de senha. Lança erro se o SMTP recusar. */
export async function sendPasswordResetCode(to: string, name: string, code: string, validMinutes: number): Promise<void> {
  const cfg = smtpConfig();
  if (!cfg.host || !cfg.user || !cfg.pass) throw new Error("SMTP não configurado");

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: { user: cfg.user, pass: cfg.pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  const firstName = (name || "").trim().split(/\s+/)[0] || "colaborador";
  const text =
    `Olá, ${firstName}.\n\n` +
    `Recebemos um pedido para redefinir a sua senha do GRAN7 HELP.\n\n` +
    `Seu código de confirmação: ${code}\n\n` +
    `O código vale por ${validMinutes} minutos. Se você não fez esse pedido, ignore este e-mail: sua senha continua a mesma.`;
  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;color:#1f2937">
      <h2 style="color:#16a34a;margin-bottom:4px">GRAN7 HELP</h2>
      <p>Olá, ${escapeHtml(firstName)}.</p>
      <p>Recebemos um pedido para redefinir a sua senha. Use o código abaixo na tela de login:</p>
      <p style="font-size:32px;font-weight:bold;letter-spacing:8px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:16px;text-align:center">${code}</p>
      <p style="font-size:13px;color:#6b7280">O código vale por ${validMinutes} minutos. Se você não fez esse pedido, ignore este e-mail: sua senha continua a mesma.</p>
    </div>`;

  await transporter.sendMail({
    from: cfg.from,
    to,
    subject: `Código para redefinir sua senha: ${code}`,
    text,
    html,
  });
}
