import { getFakeDb, saveFakeDb } from "@/lib/infrastructure/api/fake-db";
import type {
  ActivationState,
  OtpPort,
  OtpRequest,
  OtpReset,
  OtpVerify,
} from "@/lib/domain/otp/ports";
import type {
  OtpChallenge,
  OtpVerifyOutcome,
} from "@/lib/domain/otp/otp.vo";

const OTP_TTL_MS = 300_000;
const OTP_MAX_ATTEMPTS = 5;

function identityKey(input: OtpRequest | OtpVerify | { personId?: string; email?: string }): string {
  if ("personId" in input && input.personId) return `per:${input.personId}`;
  if ("email" in input && input.email) return `email:${input.email}`;
  return "unknown";
}

/**
 * OTP backed by the shared mock DB: `request` crea un challenge con
 * expiración real (5 min) e intentos; `verify` los consume. Los códigos
 * mágicos de la cheatsheet se conservan (`123456` ok, `000000` expirado…).
 * El código real generado se guarda en el challenge y también es aceptado.
 */
export class FakeOtpAdapter implements OtpPort {
  constructor(private readonly caso?: string) {}

  async request(input: OtpRequest): Promise<OtpChallenge> {
    const db = await getFakeDb();
    const key = `${identityKey(input)}:${input.purpose}`;
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const now = Date.now();
    const existing = db.otpChallenges.findIndex((c) => c.key === key);
    const record = {
      key,
      code,
      purpose: input.purpose,
      expiresAt: now + OTP_TTL_MS,
      attemptsLeft: OTP_MAX_ATTEMPTS,
      invalidated: false,
    };
    if (existing >= 0) db.otpChallenges[existing] = record;
    else db.otpChallenges.push(record);
    await saveFakeDb();
    return { purpose: input.purpose, expiresInSeconds: 300, attemptsLeft: 5 };
  }

  async verify(input: OtpVerify): Promise<OtpVerifyOutcome> {
    const code = input.code;
    if (this.caso === "expirado" || code === "000000") {
      return { ok: false, code: "EXPIRED" };
    }
    if (this.caso === "invalidado" || code === "111111") {
      return { ok: false, code: "INVALIDATED" };
    }
    if (this.caso === "bloqueado" || code === "999999") {
      return { ok: false, code: "LOCKED" };
    }
    if (code === "123456" || this.caso === "confirmado") {
      return { ok: true };
    }
    const db = await getFakeDb();
    const key = `${identityKey(input)}:${input.purpose}`;
    const challenge = db.otpChallenges.find((c) => c.key === key);
    if (!challenge) return { ok: false, code: "MISMATCH" };
    if (challenge.invalidated) return { ok: false, code: "INVALIDATED" };
    if (Date.now() > challenge.expiresAt) return { ok: false, code: "EXPIRED" };
    if (challenge.attemptsLeft <= 0) return { ok: false, code: "LOCKED" };
    if (code === challenge.code) {
      db.otpChallenges = db.otpChallenges.filter((c) => c.key !== key);
      await saveFakeDb();
      return { ok: true };
    }
    challenge.attemptsLeft -= 1;
    await saveFakeDb();
    if (challenge.attemptsLeft <= 0) return { ok: false, code: "LOCKED" };
    return { ok: false, code: "MISMATCH" };
  }

  async resetSecret(input: OtpReset): Promise<{ ok: boolean }> {
    void input;
    if (this.caso === "fallida") {
      return { ok: false };
    }
    return { ok: true };
  }

  async activationState(input: {
    personId?: string;
    email?: string;
  }): Promise<ActivationState> {
    if (this.caso === "confirmado") return { state: "VERIFIED" };
    if (this.caso === "desconocido") return { state: "UNKNOWN" };
    if (this.caso === "sin-codigo")
      return { state: "PENDING", hasOpenChallenge: false };
    const db = await getFakeDb();
    const key = identityKey(input as OtpRequest);
    const hasOpen = db.otpChallenges.some(
      (c) => c.key.startsWith(key) && Date.now() <= c.expiresAt && !c.invalidated,
    );
    if (hasOpen) return { state: "PENDING", hasOpenChallenge: true };
    return { state: "PENDING", hasOpenChallenge: false };
  }
}
