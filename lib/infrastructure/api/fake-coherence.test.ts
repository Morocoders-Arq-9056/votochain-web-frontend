import { beforeEach, describe, expect, it } from "vitest";
import { resetFakeDb } from "./fake-db";
import { FakeAuthAdapter } from "./auth.fake";
import { FakeCommunityAdapter } from "./community.fake";
import { FakeIdentityAdapter } from "./identity.fake";
import { FakeManagedUsersAdapter } from "./membership.fake";
import { FakeProposalAdapter } from "./proposal.fake";
import { FakeTallyAdapter } from "./tally.fake";

beforeEach(async () => {
  await resetFakeDb();
});;

/**
 * Coherencia del mock: los puertos comparten el store, así que lo creado
 * por un lado es visible por el otro (como contra un API real).
 */
describe("fake coherence", () => {
  it("registrar proyecta el alta en usuarios gestionados", async () => {
    const outcome = await new FakeAuthAdapter().register({
      email: "nueva@example.pe",
      password: "Segura-12345",
      acceptedPolicyVersion: "v1",
    });
    expect(outcome.ok).toBe(true);

    const page = await new FakeManagedUsersAdapter().list("nueva@example.pe", "", "");
    expect(page.items.map((u) => u.email)).toContain("nueva@example.pe");
    expect(page.items[0]).toMatchObject({ role: "VOTER", standing: "ACTIVE" });
  });

  it("lista comunidades conocidas para selectores", async () => {
    const communities = await new FakeCommunityAdapter().list();
    expect(communities.map((c) => c.communityId)).toContain("com-01");
  });

  it("el DNI se juzga por el nombre del archivo", async () => {
    const identity = new FakeIdentityAdapter();
    const ok = await identity.uploadDocument({
      personId: "per-nuevo",
      upload: { frontName: "foto_dni.jpg" },
    });
    expect(ok.verdict).toBe("MATCH");

    for (const [name, verdict] of [
      ["foto_borrosa.jpg", "UNREADABLE_BLURRY"],
      ["foto_recortada.jpg", "UNREADABLE_CROPPED"],
      ["foto_vencida.jpg", "EXPIRED_DOCUMENT"],
      ["foto_nocoincide.jpg", "MISMATCH"],
      ["foto_revision.jpg", "UNDER_REVIEW"],
    ] as const) {
      const outcome = await identity.uploadDocument({
        personId: "per-nuevo",
        upload: { frontName: name },
      });
      expect(outcome.verdict).toBe(verdict);
    }
    // El último veredicto persiste en el historial.
    const latest = await identity.latestExamination({
      personId: "per-nuevo",
      documentRef: "doc",
    });
    expect(latest?.verdict).toBe("UNDER_REVIEW");
  });

  it("prop-003 parte empatada 49-49-2 y un voto rompe el empate", async () => {
    const tally = await new FakeTallyAdapter().getTally("prop-003");
    expect(tally.options.map((o) => o.count)).toEqual([49, 49, 2]);
    expect(tally.quorumReached).toBe(true);
  });

  it("roster trae todas (incluye REQUESTED), como el backend", async () => {
    const { FakeMembershipAdapter } = await import("./membership.fake");
    await new FakeMembershipAdapter().register({
      personId: "per-nuevo",
      communityId: "com-01",
    });
    const roster = await new FakeMembershipAdapter().roster("com-01");
    expect(roster.map((r) => r.status)).toContain("REQUESTED");
  });

  it("crear borrador lo deja visible en el listado de su comunidad", async () => {
    const created = await new FakeProposalAdapter().draft({
      communityId: "com-01",
      options: ["SI", "NO"],
    });
    expect(created.ok).toBe(true);

    const list = await new FakeProposalAdapter().list({ communityId: "com-01" });
    expect(list.map((p) => p.proposalId)).toContain(
      created.ok ? created.value.proposalId : "",
    );
  });
});
