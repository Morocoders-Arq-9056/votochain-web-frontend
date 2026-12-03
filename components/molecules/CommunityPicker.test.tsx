import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CommunityPicker } from "./CommunityPicker";

describe("CommunityPicker", () => {
  it("enlaza cada comunidad a su padrón", () => {
    render(
      <CommunityPicker
        communities={[
          { communityId: "com-01", standing: "ACTIVE" },
          { communityId: "com-02", standing: "SUSPENDED" },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: /com-01/ })).toHaveAttribute(
      "href",
      "/padron?community=com-01",
    );
    expect(screen.getByText("SUSPENDED")).toBeInTheDocument();
  });

  it("sin comunidades informa en claro", () => {
    render(<CommunityPicker communities={[]} />);
    expect(screen.getByRole("status")).toHaveTextContent(/comunidades/i);
  });
});
