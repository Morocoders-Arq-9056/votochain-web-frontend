import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SelfieCapture } from "./SelfieCapture";

describe("SelfieCapture", () => {
  it("sin cámara muestra aviso de entorno y no ofrece subida", () => {
    render(<SelfieCapture onCapture={vi.fn()} />);
    expect(screen.getByText(/localhost o HTTPS/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /subir foto/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /capturar/i })).toBeNull();
  });

  it("permiso denegado muestra aviso y botón reintentar", async () => {
    const user = userEvent.setup();
    const getUserMedia = vi.fn(async () => {
      throw new Error("denied");
    });
    Object.defineProperty(window.navigator, "mediaDevices", {
      value: { getUserMedia },
      configurable: true,
    });
    render(<SelfieCapture onCapture={vi.fn()} />);
    expect(await screen.findByText(/permiso/i)).toBeInTheDocument();
    const retry = screen.getByRole("button", { name: /reintentar/i });
    getUserMedia.mockRejectedValueOnce(new Error("denied"));
    await user.click(retry);
    expect(getUserMedia).toHaveBeenCalledTimes(2);
  });

  it("adjunta el stream al video ya montado (sin marco en blanco)", async () => {
    const tracks = [{ stop: vi.fn() }];
    const stream = { getTracks: () => tracks };
    Object.defineProperty(window, "MediaStream", {
      value: class {
        getTracks() {
          return tracks;
        }
      },
      configurable: true,
    });
    Object.defineProperty(window.navigator, "mediaDevices", {
      value: { getUserMedia: vi.fn(async () => stream) },
      configurable: true,
    });
    const { container } = render(<SelfieCapture onCapture={vi.fn()} />);
    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    await waitFor(() => {
      expect(
        (container.querySelector("video") as HTMLVideoElement).srcObject,
      ).toBe(stream);
    });
    expect(
      screen.getByRole("button", { name: /capturar/i }),
    ).toBeInTheDocument();
  });
});
