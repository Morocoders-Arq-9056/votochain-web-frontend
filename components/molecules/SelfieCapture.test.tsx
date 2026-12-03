import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SelfieCapture } from "./SelfieCapture";

describe("SelfieCapture", () => {
  it("sin cámara muestra aviso y alternativa de subida", () => {
    render(<SelfieCapture onCapture={vi.fn()} />);
    expect(screen.getByText(/su cámara/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /subir foto/i }),
    ).toBeInTheDocument();
  });
});
