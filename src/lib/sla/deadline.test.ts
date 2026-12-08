/**
 * Ajuste manual do prazo de resolução (`deadline_change`, sempre com justificativa).
 * Referência: 2026-11-09 é segunda-feira; America/Bahia (UTC-3).
 */
import "./referenceTargets.testutil"; // metas fixas dos cenários (ver arquivo)
import test from "node:test";
import assert from "node:assert/strict";
import type { SlaEvent, Ticket } from "../../types";
import { verifySlaEvents } from "./events";
import { buildResolutionSnapshot, computeTicketSla } from "./ticketSla";

const T = (local: string) => Date.parse(`2026-${local}:00-03:00`);
const iso = (local: string) => new Date(T(local)).toISOString();
let n = 0;
const ev = (type: SlaEvent["type"], at: string, extra: Partial<SlaEvent> = {}): SlaEvent => ({ id: `e${++n}`, type, at: iso(at), by: "Tec", ...extra });
const change = (at: string, to: string, extra: Partial<SlaEvent> = {}) =>
  ev("deadline_change", at, { toDueAt: iso(to), reason: "Depende de peça do fornecedor", ...extra });
const mk = (over: Partial<Ticket> = {}): Ticket => ({
  id: String(++n), title: "t", description: "d", category: "Software", priority: "Média", status: "Em Atendimento",
  requesterName: "Solic", requesterDepartment: "X", assignedTo: "Tec", createdAt: iso("11-09T08:00"), updatedAt: iso("11-09T08:00"),
  slaLimit: iso("11-10T08:00"), aiCategory: "", aiPriority: "", aiReasoning: "", aiSuggestions: "", comments: [], ...over,
});

test("sem ajuste: Média vence em 480 min úteis (seg 17:30)", () => {
  const s = computeTicketSla(mk(), T("11-09T09:00"));
  assert.equal(s.resolution.dueAt, T("11-09T17:30"));
  assert.deepEqual(s.deadlineChanges, []);
});

test("ajuste antes de vencer passa a valer como novo vencimento", () => {
  const t = mk({ slaEvents: [change("11-09T10:00", "11-11T12:00")] });
  const before = computeTicketSla(t, T("11-10T10:00"));
  assert.equal(before.resolution.dueAt, T("11-11T12:00"));
  assert.notEqual(before.resolution.state, "breached");
  assert.equal(before.deadlineChanges.length, 1);
  assert.equal(before.deadlineChanges[0].reason, "Depende de peça do fornecedor");
  assert.equal(computeTicketSla(t, T("11-11T13:45")).resolution.state, "breached");
});

test("antes do instante do ajuste, vale a meta da política", () => {
  const t = mk({ slaEvents: [change("11-10T10:00", "11-12T12:00")] });
  // resolução calculada em um instante anterior ao ajuste ignora o ajuste
  assert.equal(computeTicketSla(t, T("11-09T09:00")).resolution.dueAt, T("11-09T17:30"));
});

test("pausa depois do ajuste adia o novo vencimento", () => {
  const t = mk({ slaEvents: [change("11-09T10:00", "11-11T12:00"), ev("pause", "11-10T09:00"), ev("resume", "11-10T10:00")] });
  assert.equal(computeTicketSla(t, T("11-10T11:00")).resolution.dueAt, T("11-11T14:30"));
});

test("último ajuste prevalece", () => {
  const t = mk({ slaEvents: [change("11-09T10:00", "11-11T12:00"), change("11-10T10:00", "11-13T17:00")] });
  assert.equal(computeTicketSla(t, T("11-10T11:00")).resolution.dueAt, T("11-13T17:00"));
});

test("ajuste feito depois de vencido não apaga a violação", () => {
  const t = mk({ slaEvents: [change("11-10T09:00", "11-12T12:00", { breached: { firstResponse: true, resolution: true } })] });
  const s = computeTicketSla(t, T("11-10T10:00"));
  assert.equal(s.resolution.state, "breached");
  assert.equal(s.resolution.dueAt, T("11-12T12:00"));
});

test("resolução congela o prazo ajustado no snapshot", () => {
  const t = mk({ slaEvents: [change("11-09T10:00", "11-11T12:00")] });
  const snap = buildResolutionSnapshot(t, T("11-10T15:00"));
  assert.ok(snap);
  assert.equal(snap!.result, "met");
  assert.equal(snap!.dueAt, iso("11-11T12:00"));
});

test("integridade: ajuste sem justificativa ou sem data é sinalizado", () => {
  const r = verifySlaEvents([ev("deadline_change", "11-09T10:00", { toDueAt: iso("11-11T12:00"), reason: "curto" }), ev("deadline_change", "11-09T11:00", { reason: "Justificativa longa o bastante" })]);
  assert.equal(r.ok, false);
  assert.equal(r.problems.length, 2);
  assert.ok(verifySlaEvents([change("11-09T10:00", "11-11T12:00")]).ok);
});
