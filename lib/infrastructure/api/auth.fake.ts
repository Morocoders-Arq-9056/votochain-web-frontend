import { getFakeDb, newMockId, saveFakeDb } from "@/lib/infrastructure/api/fake-db";
import type { AuthPort } from "@/lib/domain/auth/ports";
import type {
  ChangeEmailCommand,
  ChangeEmailOutcome,
} from "@/lib/domain/auth/change-email.vo";
import type { UnlinkOutsideOutcome } from "@/lib/domain/auth/outside-identity.vo";
import type { LoginCommand, LoginOutcome } from "@/lib/domain/auth/login.vo";
import type {
  RegisterCommand,
  RegisterOutcome,
} from "@/lib/domain/auth/register.vo";

/**
 * Auth backed by the shared mock DB (seeded from `fixtures/users.json`).
 * `register` persiste: el email queda ocupado y `login` lo reconoce.
 * Los correos mágicos de la cheatsheet (`duplicado`, `bloqueo`, …) se
 * conservan como overrides para la demo.
 */
export class FakeAuthAdapter implements AuthPort {
  constructor(private readonly caso?: string) {}

  async register(command: RegisterCommand): Promise<RegisterOutcome> {
    const db = await getFakeDb();
    if (command.email.includes("duplicado")) {
      return { ok: false, code: "DUPLICATE" };
    }
    if (!command.acceptedPolicyVersion) {
      return { ok: false, code: "TERMS_REQUIRED" };
    }
    if (db.users.some((u) => u.email.toLowerCase() === command.email.toLowerCase())) {
      return { ok: false, code: "DUPLICATE" };
    }
    const personId = newMockId("per");
    const userId = newMockId("usr");
    db.users.push({
      userId,
      personId,
      email: command.email,
      standing: "ACTIVE",
      outsideLinked: [],
    });
    // MOCK-ONLY: en el mock el registro también alimenta la proyección de
    // usuarios gestionados, para que el alta sea visible en `/usuarios`
    // (en el backend real son tiendas separadas: User ≠ Member).
    if (
      !db.managedUsers.some(
        (u) => u.email.toLowerCase() === command.email.toLowerCase(),
      )
    ) {
      const local = command.email.split("@")[0] ?? command.email;
      const name = local
        .split(/[._-]+/)
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
      db.managedUsers.push({
        id: newMockId("u"),
        name: name || command.email,
        email: command.email,
        role: "VOTER",
        standing: "ACTIVE",
      });
    }
    await saveFakeDb();
    return { ok: true, email: command.email, personId };
  }

  async login(command: LoginCommand): Promise<LoginOutcome> {
    if (this.caso === "bloqueo" || command.email.includes("bloqueo")) {
      return { ok: false, code: "LOCKED" };
    }
    if (this.caso === "suspendida" || command.email.includes("suspendida")) {
      return { ok: false, code: "SUSPENDED" };
    }
    if (this.caso === "sesion" || command.email.includes("sesion")) {
      return { ok: false, code: "PREVIOUS_SESSION" };
    }
    if (
      command.proofKind === "LOCAL" &&
      (this.caso === "fallida" ||
        command.email.includes("incorrecta") ||
        command.password === "incorrecta")
    ) {
      return { ok: false, code: "INVALID_CREDENTIALS" };
    }
    if (
      command.proofKind === "OUTSIDE" &&
      (this.caso === "fallida" || command.email.includes("incorrecta"))
    ) {
      return { ok: false, code: "INVALID_CREDENTIALS" };
    }
    if (
      command.proofKind === "OUTSIDE" &&
      (this.caso === "sinvinculo" || command.email.includes("sinvinculo"))
    ) {
      return { ok: false, code: "OUTSIDE_NOT_LINKED" };
    }
    const db = await getFakeDb();
    const stored = db.users.find(
      (u) => u.email.toLowerCase() === command.email.toLowerCase(),
    );
    if (stored) {
      if (stored.standing === "LOCKED") return { ok: false, code: "LOCKED" };
      if (stored.standing === "SUSPENDED") return { ok: false, code: "SUSPENDED" };
      if (command.proofKind === "OUTSIDE" && stored.outsideLinked.length === 0) {
        return { ok: false, code: "OUTSIDE_NOT_LINKED" };
      }
      return { ok: true, userId: stored.userId, personId: stored.personId };
    }
    return { ok: true, userId: "fake-user-id", personId: "per-fake" };
  }

  async requestPasswordRecovery(): Promise<{ ok: boolean }> {
    return { ok: true };
  }

  async changePassword(): Promise<{ ok: boolean }> {
    if (this.caso === "fallida") {
      return { ok: false };
    }
    return { ok: true };
  }

  async changeEmail(command: ChangeEmailCommand): Promise<ChangeEmailOutcome> {
    if (this.caso === "fallida") {
      return { ok: false, code: "UNAVAILABLE" };
    }
    if (command.email.includes("duplicado")) {
      return { ok: false, code: "DUPLICATE" };
    }
    if (!command.email.includes("@")) {
      return { ok: false, code: "INVALID_EMAIL" };
    }
    const db = await getFakeDb();
    if (
      db.users.some(
        (u) =>
          u.email.toLowerCase() === command.email.toLowerCase() &&
          u.userId !== command.userId,
      )
    ) {
      return { ok: false, code: "DUPLICATE" };
    }
    const stored = db.users.find((u) => u.userId === command.userId);
    if (stored) {
      stored.email = command.email;
      await saveFakeDb();
    }
    return { ok: true, email: command.email };
  }

  async signOut(): Promise<void> {}

  async outsideIdentities(userId: string): Promise<string[]> {
    if (this.caso === "vinculado") return ["auth0"];
    const db = await getFakeDb();
    return db.users.find((u) => u.userId === userId)?.outsideLinked ?? [];
  }

  async unlinkOutside(
    userId: string,
    provider: string,
  ): Promise<UnlinkOutsideOutcome> {
    if (this.caso === "fallida") {
      return { ok: false, code: "UNAVAILABLE" };
    }
    if (this.caso === "vinculado") {
      return { ok: true };
    }
    const db = await getFakeDb();
    const stored = db.users.find((u) => u.userId === userId);
    if (!stored || !stored.outsideLinked.includes(provider)) {
      return { ok: false, code: "NOT_LINKED" };
    }
    stored.outsideLinked = stored.outsideLinked.filter((p) => p !== provider);
    await saveFakeDb();
    return { ok: true };
  }
}
