import React from "react";
import { Hourglass } from "lucide-react";
import { TONE, Tone } from "./StatCard";

interface PillProps {
  tone: Tone;
  children: React.ReactNode;
  dot?: boolean;
  /** Ícone no lugar do ponto colorido. */
  icon?: React.ElementType;
  title?: string;
}

export function Pill({ tone, children, dot = true, icon: Icon, title }: PillProps) {
  return (
    <span title={title} className={`inline-flex items-center gap-1.5 h-[22px] px-2 rounded-full border text-xs font-medium whitespace-nowrap ${TONE[tone].chip}`}>
      {Icon ? <Icon className="h-3 w-3" aria-hidden /> : dot && <span className={`w-1.5 h-1.5 rounded-full ${TONE[tone].bar}`} aria-hidden />}
      {children}
    </span>
  );
}

export const STATUS_TONE: Record<string, Tone> = {
  Aberto: "amber",
  Pendente: "amber",
  "Em Atendimento": "sky",
  Testando: "sky",
  "Aguardando Solicitante": "amber",
  Resolvido: "emerald",
  Fechado: "neutral",
};

export const WAITING_REQUESTER_STATUS = "Aguardando Solicitante";

/** Selo "aguardando resposta do solicitante" (SLA de resolução pausado). */
export function WaitingRequesterFlag({ since, compact = false }: { since?: string | null; compact?: boolean }) {
  const when = since ? new Date(since) : null;
  const sinceText = when && !Number.isNaN(when.getTime())
    ? `desde ${when.toLocaleDateString("pt-BR")} ${when.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`
    : "";
  return (
    <Pill tone="amber" icon={Hourglass} title={`Aguardando resposta do solicitante${sinceText ? ` ${sinceText}` : ""} — SLA de resolução pausado`}>
      {compact ? "Aguardando solicitante" : <>Aguardando resposta do solicitante{sinceText && <span className="font-normal opacity-80">· {sinceText}</span>}</>}
    </Pill>
  );
}

export function StatusBadge({ status }: { status: string }) {
  if (status === WAITING_REQUESTER_STATUS) return <WaitingRequesterFlag compact />;
  return <Pill tone={STATUS_TONE[status] ?? "neutral"}>{status === "Aberto" ? "Pendente" : status}</Pill>;
}

export const PRIORITY_TONE: Record<string, Tone> = {
  Urgente: "rose",
  Alta: "amber",
  Média: "sky",
  Baixa: "neutral",
};

export function PriorityBadge({ priority }: { priority: string }) {
  return <Pill tone={PRIORITY_TONE[priority] ?? "neutral"}>{priority}</Pill>;
}

/** Rótulo de SLA vindo de getSlaEscalation (texto em caixa alta) → tom + texto legível. */
const SLA_MAP: Record<string, { tone: Tone; text: string }> = {
  "CONCLUÍDO": { tone: "emerald", text: "Concluído" },
  ATRASADO: { tone: "rose", text: "Atrasado" },
  "URGÊNCIA": { tone: "amber", text: "Urgência" },
  "ATENÇÃO": { tone: "amber", text: "Atenção" },
  "DENTRO PRAZO": { tone: "emerald", text: "No prazo" },
  "EM RISCO": { tone: "amber", text: "Em risco" },
  PAUSADO: { tone: "sky", text: "Pausado" },
  "SEM SLA": { tone: "neutral", text: "Sem SLA" },
};

export function SlaBadge({ label }: { label: string }) {
  const m = SLA_MAP[label] ?? { tone: "neutral" as Tone, text: label };
  return <Pill tone={m.tone}>{m.text}</Pill>;
}
