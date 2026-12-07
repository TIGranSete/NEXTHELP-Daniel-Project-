import test from "node:test";
import assert from "node:assert/strict";
import {
  RESET_CODE_MAX_ATTEMPTS,
  RESET_CODE_RESEND_MS,
  RESET_CODE_TTL_MS,
  checkResetCode,
  createResetRecord,
  generateResetCode,
  isResetCodeFormat,
  maskEmail,
  resendWaitMs,
} from "./passwordResetCode";

test("código tem sempre 6 dígitos", () => {
  for (let i = 0; i < 200; i++) assert.match(generateResetCode(), /^\d{6}$/);
});

test("formato do código", () => {
  assert.equal(isResetCodeFormat("012345"), true);
  assert.equal(isResetCodeFormat(" 012345 "), true);
  assert.equal(isResetCodeFormat("12345"), false);
  assert.equal(isResetCodeFormat("abcdef"), false);
  assert.equal(isResetCodeFormat(123456), false);
});

test("registro não guarda o código em texto puro", () => {
  const rec = createResetRecord("123456", 1000);
  assert.ok(!JSON.stringify(rec).includes("123456"));
  assert.equal(rec.expiresAt, 1000 + RESET_CODE_TTL_MS);
  assert.equal(rec.attempts, 0);
});

test("código certo dentro da validade é aceito", () => {
  const rec = createResetRecord("654321", 0);
  assert.deepEqual(checkResetCode(rec, "654321", 1000), { result: "ok" });
});

test("sem registro ou vencido", () => {
  assert.deepEqual(checkResetCode(undefined, "000000", 0), { result: "missing" });
  const rec = createResetRecord("111111", 0);
  assert.deepEqual(checkResetCode(rec, "111111", RESET_CODE_TTL_MS), { result: "expired" });
});

test("tentativas erradas são contadas e esgotam o código", () => {
  let rec = createResetRecord("222222", 0);
  for (let i = 1; i < RESET_CODE_MAX_ATTEMPTS; i++) {
    const r = checkResetCode(rec, "999999", 10);
    assert.equal(r.result, "invalid");
    if (r.result !== "invalid") return;
    assert.equal(r.remaining, RESET_CODE_MAX_ATTEMPTS - i);
    rec = r.record;
  }
  assert.deepEqual(checkResetCode(rec, "999999", 10), { result: "too_many_attempts" });
  // Mesmo o código certo deixa de valer depois de esgotar as tentativas.
  const exhausted = { ...rec, attempts: RESET_CODE_MAX_ATTEMPTS };
  assert.deepEqual(checkResetCode(exhausted, "222222", 10), { result: "too_many_attempts" });
});

test("intervalo para reenviar", () => {
  const rec = createResetRecord("333333", 0);
  assert.equal(resendWaitMs(rec, 0), RESET_CODE_RESEND_MS);
  assert.equal(resendWaitMs(rec, RESET_CODE_RESEND_MS), 0);
  assert.equal(resendWaitMs(undefined, 0), 0);
});

test("e-mail mascarado", () => {
  assert.equal(maskEmail("joao.silva@gran7.com.br"), "jo•••@gran7.com.br");
  assert.equal(maskEmail("a@x.com"), "a•••@x.com");
});
