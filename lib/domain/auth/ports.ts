import type {
  ChangeEmailCommand,
  ChangeEmailOutcome,
} from "./change-email.vo";
import type { LoginCommand, LoginOutcome } from "./login.vo";
import type { RegisterCommand, RegisterOutcome } from "./register.vo";
import type { UnlinkOutsideOutcome } from "./outside-identity.vo";

export interface AuthPort {
  register(command: RegisterCommand): Promise<RegisterOutcome>;
  login(command: LoginCommand): Promise<LoginOutcome>;
  requestPasswordRecovery(email: string): Promise<{ ok: boolean }>;
  changePassword(userId: string, newSecret: string): Promise<{ ok: boolean }>;
  changeEmail(command: ChangeEmailCommand): Promise<ChangeEmailOutcome>;
  /**
   * Pruebas externas vinculadas (`GET /users/:id/outside-identities`, UC7–UC8).
   * Vacío = sin vincular. Sin OAuth en el frontend no se puede vincular
   * (el backend exige `provider` + `externalId` del prover), solo leer y desvincular.
   */
  outsideIdentities(userId: string): Promise<string[]>;
  unlinkOutside(
    userId: string,
    provider: string,
  ): Promise<UnlinkOutsideOutcome>;
  signOut(email: string): Promise<void>;
}
