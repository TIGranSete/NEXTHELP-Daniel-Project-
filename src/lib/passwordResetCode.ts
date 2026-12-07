/**
 * Código de confirmação do "Esqueci a senha" (uso EXCLUSIVO do servidor: usa o `crypto` do Node).
 *
 * O código de 6 dígitos é enviado por e-mail e nunca fica guardado em texto puro: o servidor guarda só
 * o hash (SHA-256 com sal aleatório), a validade e o número de tentativas erradas.
 */
import crypto from "crypto";

export const RESET_CODE_TTL_MS = 10 * 60 * 1000; // o código vale 10 minutos
export const RESET_CODE_MAX_ATTEMPTS = 5; // tentativas erradas antes de invalidar o código
export const RESET_CODE_RESEND_MS = 60 * 1000; // intervalo mínimo entre dois envios para o mesmo e-mail

export interface ResetCodeRecord {
  codeHash: string;
  salt: string;
  expiresAt: number;
  attempts: number;
  sentAt: number;
}

export type ResetCodeCheck =
  | { result: "ok" }
  | { result: "missing" }
  | { result: "expired" }
  | { result: "invalid"; remaining: number; record: ResetCodeRecord }
  | { result: "too_many_attempts" };

/** Código numérico de 6 dígitos gerado com fonte criptográfica. */
export function generateResetCode(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function isResetCodeFormat(code: unknown): code is string {
  return typeof code === "string" && /^\d{6}$/.test(code.trim());
}

function hashCode(code: string, salt: string): string {
  return crypto.createHash("sha256").update(`${salt}:${code.trim()}`).digest("hex");
}

export function createResetRecord(code: string, now: number = Date.now()): ResetCodeRecord {
  const salt = crypto.randomBytes(16).toString("hex");
  return { codeHash: hashCode(code, salt), salt, expiresAt: now + RESET_CODE_TTL_MS, attempts: 0, sentAt: now };
}

/** Quanto falta (ms) para poder reenviar o código; 0 se já pode. */
export function resendWaitMs(record: ResetCodeRecord | undefined, now: number = Date.now()): number {
  if (!record || record.expiresAt <= now) return 0;
  return Math.max(0, record.sentAt + RESET_CODE_RESEND_MS - now);
}

/**
 * Confere o código. Em erro, devolve o registro com a tentativa contada (o chamador o salva);
 * na última tentativa errada o código deixa de valer ("too_many_attempts").
 */
export function checkResetCode(record: ResetCodeRecord | undefined, code: string, now: number = Date.now()): ResetCodeCheck {
  if (!record) return { result: "missing" };
  if (record.expiresAt <= now) return { result: "expired" };
  if (record.attempts >= RESET_CODE_MAX_ATTEMPTS) return { result: "too_many_attempts" };

  const expected = Buffer.from(record.codeHash, "hex");
  const given = Buffer.from(hashCode(code, record.salt), "hex");
  if (expected.length === given.length && crypto.timingSafeEqual(expected, given)) {
    return { result: "ok" };
  }

  const updated: ResetCodeRecord = { ...record, attempts: record.attempts + 1 };
  const remaining = RESET_CODE_MAX_ATTEMPTS - updated.attempts;
  if (remaining <= 0) return { result: "too_many_attempts" };
  return { result: "invalid", remaining, record: updated };
}

/** "joao.silva@gran7.com.br" → "jo•••@gran7.com.br" (para mostrar na tela sem expor o endereço inteiro). */
export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return email;
  const visible = user.slice(0, Math.min(2, user.length));
  return `${visible}•••@${domain}`;
}
