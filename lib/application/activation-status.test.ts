import { describe, expect, it, vi } from "vitest";
import { createActivationStatusService } from "./activation-status";
import type { ActivationState, OtpPort } from "@/lib/domain/otp/ports";

function portWith(state: ActivationState | Error, onRequest?: () => void): OtpPort {
  return {
    request: vi.fn(async () => {
      onRequest?.();
      return { purpose: "email" as const, expiresInSeconds: 300, attemptsLeft: 5 };
    }),
    verify: vi.fn(async () => ({ ok: true as const })),
    resetSecret: vi.fn(async () => ({ ok: true })),
    activationState: vi.fn(async (): Promise<ActivationState> => {
      if (state instanceof Error) throw state;
      return state;
    }),
  };
}

describe("createActivationStatusService.resolveAfterFailedLogin", () => {
  it("VERIFIED pasa sin emitir código", async () => {
    const port = portWith({ state: "VERIFIED" });
    const outcome = await createActivationStatusService(port).resolveAfterFailedLogin(
      "ada@votachain.dev",
    );
    expect(outcome).toEqual({ kind: "VERIFIED" });
    expect(port.request).not.toHaveBeenCalled();
  });

  it("UNKNOWN pasa sin emitir código", async () => {
    const port = portWith({ state: "UNKNOWN" });
    const outcome = await createActivationStatusService(port).resolveAfterFailedLogin(
      "nadie@votachain.dev",
    );
    expect(outcome).toEqual({ kind: "UNKNOWN" });
    expect(port.request).not.toHaveBeenCalled();
  });

  it("PENDING con OPEN reutiliza el código sin emitir", async () => {
    const port = portWith({ state: "PENDING", hasOpenChallenge: true });
    const outcome = await createActivationStatusService(port).resolveAfterFailedLogin(
      "ada@votachain.dev",
    );
    expect(outcome).toEqual({ kind: "PENDING", codeEnsured: false });
    expect(port.request).not.toHaveBeenCalled();
  });

  it("PENDING sin OPEN emite un código nuevo", async () => {
    const port = portWith({ state: "PENDING", hasOpenChallenge: false });
    const outcome = await createActivationStatusService(port).resolveAfterFailedLogin(
      "ada@votachain.dev",
    );
    expect(outcome).toEqual({ kind: "PENDING", codeEnsured: true });
    expect(port.request).toHaveBeenCalledWith({
      email: "ada@votachain.dev",
      purpose: "email",
    });
  });

  it("si la emisión falla, igual redirige PENDING sin código asegurado", async () => {
    const port: OtpPort = {
      request: vi.fn(async () => {
        throw new Error("red caída");
      }),
      verify: vi.fn(async () => ({ ok: true as const })),
      resetSecret: vi.fn(async () => ({ ok: true })),
      activationState: vi.fn(async (): Promise<ActivationState> => ({
        state: "PENDING",
        hasOpenChallenge: false,
      })),
    };
    const outcome = await createActivationStatusService(port).resolveAfterFailedLogin(
      "ada@votachain.dev",
    );
    expect(outcome).toEqual({ kind: "PENDING", codeEnsured: false });
  });

  it("email inválido es UNKNOWN sin llamar a la red", async () => {
    const port = portWith({ state: "VERIFIED" });
    const outcome = await createActivationStatusService(port).resolveAfterFailedLogin(
      "no-es-un-correo",
    );
    expect(outcome).toEqual({ kind: "UNKNOWN" });
    expect(port.activationState).not.toHaveBeenCalled();
  });

  it("fallo de red del estado degrada a UNAVAILABLE", async () => {
    const port = portWith(new Error("red caída"));
    const outcome = await createActivationStatusService(port).resolveAfterFailedLogin(
      "ada@votachain.dev",
    );
    expect(outcome).toEqual({ kind: "UNAVAILABLE" });
  });
});
