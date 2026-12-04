import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OwnMembershipRequest } from "./OwnMembershipRequest";

describe("OwnMembershipRequest", () => {
  it("miembro activo no ve la tarjeta", () => {
    const { container } = render(
      <OwnMembershipRequest
        communityId="com-01"
        ownStatus="ACTIVE"
        canSelfJoin
        onRequest={vi.fn()}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("admin no ve la tarjeta aunque no tenga membresía", () => {
    const { container } = render(
      <OwnMembershipRequest
        communityId="com-01"
        ownStatus={null}
        canSelfJoin={false}
        onRequest={vi.fn()}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("sin membresía ofrece solicitar y confirma el envío", async () => {
    const user = userEvent.setup();
    const onRequest = vi.fn(async () => ({ ok: true }));
    render(
      <OwnMembershipRequest
        communityId="com-01"
        ownStatus={null}
        canSelfJoin
        onRequest={onRequest}
      />,
    );
    await user.click(screen.getByRole("button", { name: /solicitar unirme/i }));
    expect(onRequest).toHaveBeenCalledWith("com-01");
    expect(await screen.findByText(/pendiente de aprobación/i)).toBeInTheDocument();
  });

  it("solicitud ya pedida muestra pendiente sin botón", () => {
    render(
      <OwnMembershipRequest
        communityId="com-01"
        ownStatus="REQUESTED"
        canSelfJoin
        onRequest={vi.fn()}
      />,
    );
    expect(screen.getByText(/pendiente de aprobación/i)).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
