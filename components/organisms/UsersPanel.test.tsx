import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UsersPanel } from "./UsersPanel";

const users = [
  { id: "u-01", name: "María", email: "m@m.pe", role: "VOTER", standing: "ACTIVE" },
  { id: "u-03", name: "Ana", email: "a@a.pe", role: "VOTER", standing: "SUSPENDED" },
] as const;

function props(overrides = {}) {
  return {
    query: "",
    role: "",
    standing: "",
    users: [...users],
    total: 2,
    pendingAction: null,
    searchLabel: "Buscar",
    roleLabel: "Rol",
    standingLabel: "Estado",
    onQuery: vi.fn(),
    onRole: vi.fn(),
    onStanding: vi.fn(),
    onOpen: vi.fn(),
    onAction: vi.fn(),
    ...overrides,
  };
}

describe("UsersPanel", () => {
  it("ofrece acciones de rol y estado por fila", async () => {
    const onAction = vi.fn();
    const user = userEvent.setup();
    render(<UsersPanel {...props({ onAction })} />);

    await user.click(screen.getAllByRole("button", { name: /Dar rol/ })[0]);
    expect(onAction).toHaveBeenCalledWith("u-01", "grantAdmin");

    await user.click(screen.getAllByRole("button", { name: /Suspender/ })[0]);
    expect(onAction).toHaveBeenCalledWith("u-01", "suspend");

    await user.click(screen.getAllByRole("button", { name: /Rehabilitar/ })[0]);
    expect(onAction).toHaveBeenCalledWith("u-03", "reinstate");
  });
});
