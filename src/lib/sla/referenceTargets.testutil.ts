/**
 * SOMENTE PARA TESTES. Importe como PRIMEIRO import de um arquivo de teste.
 *
 * Os testes do motor de SLA verificam a MECÂNICA (calendário útil, pausas, reaberturas,
 * mudança de prioridade, indicadores) com cenários de datas calculadas à mão sobre uma tabela
 * de metas fixa. Para que mudar as metas da política vigente não exija recalcular esses
 * cenários, cada arquivo de teste roda com a tabela de referência abaixo (cada arquivo do
 * `node --test` roda em processo próprio, então isso não vaza para outros arquivos nem para o app).
 *
 * As metas oficiais vigentes são conferidas à parte, via `OFFICIAL_TARGETS`.
 */
import { SLA_POLICY, SlaPriorityKey, SlaTargets } from "./config";

/** Cópia das metas oficiais antes da troca (para o teste que confere a política vigente). */
export const OFFICIAL_TARGETS: Record<SlaPriorityKey, SlaTargets> = JSON.parse(JSON.stringify(SLA_POLICY.targets));

/** Tabela de referência dos cenários de teste (minutos úteis). */
export const REFERENCE_TARGETS: Record<SlaPriorityKey, SlaTargets> = {
  Crítica: { firstResponseMin: 15, resolutionMin: 120 },
  Alta: { firstResponseMin: 30, resolutionMin: 240 },
  Média: { firstResponseMin: 120, resolutionMin: 480 },
  Baixa: { firstResponseMin: 240, resolutionMin: 960 },
};

(SLA_POLICY as { targets: Record<SlaPriorityKey, SlaTargets> }).targets = REFERENCE_TARGETS;
