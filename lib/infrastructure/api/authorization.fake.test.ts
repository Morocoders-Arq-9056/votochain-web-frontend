import { beforeEach, describe, expect, it } from "vitest";
import { resetFakeDb } from "./fake-db";
import { FakeAuthorizationAdapter } from "./authorization.fake";

beforeEach(async () => {
  await resetFakeDb();
});;

describe("FakeAuthorizationAdapter", () => {
  it("sin identidad registrada niega por verificación pendiente", async () => {
    // per-nuevo no existe en el seed: ni membresía ni identidad.
    const facts = await new FakeAuthorizationAdapter().request({
      proposalId: "prop-001",
      personId: "per-nuevo",
    });
    expect(facts.authorizationState).toBe("DENIED");
  });

  it("sin membresía niega aunque tenga identidad", async () => {
    const { FakeIdentityAdapter } = await import("./identity.fake");
    await new FakeIdentityAdapter().uploadDocument({
      personId: "per-nuevo",
      upload: { frontName: "foto_dni.jpg" },
    });
    const facts = await new FakeAuthorizationAdapter().request({
      proposalId: "prop-001",
      personId: "per-nuevo",
    });
    expect(facts.authorizationState).toBe("DENIED");
    expect(facts.denialReason).toMatch(/padrón/i);
  });

  it("directiva verificada obtiene GRANTED", async () => {
    const facts = await new FakeAuthorizationAdapter().request({
      proposalId: "prop-001",
      personId: "persona-demo",
    });
    expect(facts.authorizationState).toBe("GRANTED");
    expect(facts.authorization?.code).toMatch(/^AUT-/);
  });

  it("identidad no MATCH niega aunque la membresía esté activa", async () => {
    const { FakeIdentityAdapter } = await import("./identity.fake");
    await new FakeIdentityAdapter().uploadDocument({
      personId: "persona-demo",
      upload: { frontName: "foto_nocoincide.jpg" },
    });
    const facts = await new FakeAuthorizationAdapter().request({
      proposalId: "prop-001",
      personId: "persona-demo",
    });
    expect(facts.authorizationState).toBe("DENIED");
  });
});
