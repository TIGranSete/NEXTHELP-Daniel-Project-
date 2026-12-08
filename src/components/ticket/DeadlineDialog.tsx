import React, { useEffect, useRef, useState } from "react";
import { CalendarClock, X } from "lucide-react";
import { DEADLINE_MAX_AHEAD_DAYS, DEADLINE_MIN_REASON_LENGTH } from "../../lib/sla/config";

interface Props {
  ticketId: string;
  /** Vencimento atual (ms), se houver. */
  currentDueAt: number | null;
  onCancel: () => void;
  onConfirm: (dueAtIso: string, reason: string) => void;
}

/** "yyyy-MM-ddTHH:mm" no fuso do navegador (formato do <input type="datetime-local">). */
function toLocalInput(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const fmt = (ms: number) => {
  const d = new Date(ms);
  return `${d.toLocaleDateString("pt-BR")} ${d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
};

/**
 * Alteração manual do vencimento da resolução. A justificativa é obrigatória e fica gravada
 * na trilha de SLA e na atividade do chamado. Um atraso que já aconteceu não é apagado.
 */
export default function DeadlineDialog({ ticketId, currentDueAt, onCancel, onConfirm }: Props) {
  const now = Date.now();
  const initial = currentDueAt !== null && currentDueAt > now ? currentDueAt + 86_400_000 : now + 86_400_000;
  const [value, setValue] = useState(() => toLocalInput(initial));
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => ref.current?.focus(), []);

  const dueMs = value ? new Date(value).getTime() : NaN;
  const dateOk = Number.isFinite(dueMs) && dueMs > Date.now() + 60_000 && dueMs <= Date.now() + DEADLINE_MAX_AHEAD_DAYS * 86_400_000;
  const reasonOk = reason.trim().length >= DEADLINE_MIN_REASON_LENGTH;
  const overdue = currentDueAt !== null && currentDueAt < now;
  const valid = dateOk && reasonOk;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/40" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="deadline-title"
        className="w-full max-w-md rounded-xl border border-default bg-surface shadow-raised p-5"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            onCancel();
          }
        }}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <h2 id="deadline-title" className="flex items-center gap-2 text-base font-semibold text-primary">
            <CalendarClock className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden />
            Alterar prazo do chamado #{ticketId}
          </h2>
          <button type="button" onClick={onCancel} aria-label="Fechar" className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-secondary hover:bg-surface-2 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="text-[13px] text-secondary mb-4 leading-relaxed">
          Prazo atual: <strong className="text-primary">{currentDueAt !== null ? fmt(currentDueAt) : "—"}</strong>.
          A alteração e a justificativa ficam registradas no histórico do chamado.
          {overdue && <> <span className="text-rose-600 dark:text-rose-400 font-medium">O prazo atual já venceu: o atraso continua registrado no SLA.</span></>}
        </p>

        <label className="block text-xs font-semibold text-secondary mb-1" htmlFor="deadline-date">Novo prazo *</label>
        <input
          id="deadline-date"
          ref={ref}
          type="datetime-local"
          value={value}
          min={toLocalInput(Date.now())}
          max={toLocalInput(Date.now() + DEADLINE_MAX_AHEAD_DAYS * 86_400_000)}
          onChange={(e) => setValue(e.target.value)}
          className="h-9 w-full bg-surface border border-default rounded-lg px-2.5 text-sm text-primary focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
        />
        <p className={`text-[11px] mt-1 mb-3 ${value && !dateOk ? "text-rose-600 dark:text-rose-400" : "text-muted"}`}>
          Precisa ser no futuro e no máximo {DEADLINE_MAX_AHEAD_DAYS} dias à frente.
        </p>

        <label className="block text-xs font-semibold text-secondary mb-1" htmlFor="deadline-reason">Justificativa *</label>
        <textarea
          id="deadline-reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={4}
          maxLength={500}
          placeholder="Por que este chamado precisa de mais tempo? Ex.: aguardando peça do fornecedor…"
          className="w-full bg-surface border border-default rounded-lg px-2.5 py-2 text-sm text-primary focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 resize-none"
        />
        <p className={`text-[11px] mt-1 ${reason.length > 0 && !reasonOk ? "text-rose-600 dark:text-rose-400" : "text-muted"}`}>
          Mínimo de {DEADLINE_MIN_REASON_LENGTH} caracteres ({reason.trim().length}/{DEADLINE_MIN_REASON_LENGTH}).
        </p>

        <div className="flex justify-end gap-2 mt-4">
          <button type="button" onClick={onCancel} className="h-9 px-3.5 rounded-lg border border-default bg-surface hover:bg-surface-2 text-sm font-medium text-secondary cursor-pointer">Cancelar</button>
          <button
            type="button"
            disabled={!valid || busy}
            onClick={() => {
              if (!valid) return;
              setBusy(true);
              onConfirm(new Date(dueMs).toISOString(), reason.trim());
            }}
            className="h-9 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Salvar novo prazo
          </button>
        </div>
      </div>
    </div>
  );
}
