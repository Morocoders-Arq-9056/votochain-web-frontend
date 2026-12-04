import { describe, expect, it, vi } from "vitest";
import {
  __clearMemoryForTests,
  clearCaptureTray,
  downscaleToDataUrl,
  getCaptureTray,
  setDniPreview,
  setSelfiePreview,
} from "./capture-tray";

describe("capture-tray", () => {
  it("guarda y limpia las vistas previas de la sesión", () => {
    clearCaptureTray();
    expect(getCaptureTray()).toEqual({ dniUrl: null, selfieUrl: null });
    setDniPreview("blob:dni");
    setSelfiePreview("data:selfie");
    expect(getCaptureTray()).toEqual({ dniUrl: "blob:dni", selfieUrl: "data:selfie" });
    clearCaptureTray();
    expect(getCaptureTray().dniUrl).toBeNull();
  });

  it("recupera de localStorage tras perder la memoria (recarga)", () => {
    clearCaptureTray();
    setDniPreview("data:image/jpeg;base64,abc");
    __clearMemoryForTests();
    expect(getCaptureTray()).toEqual({
      dniUrl: "data:image/jpeg;base64,abc",
      selfieUrl: null,
    });
    clearCaptureTray();
  });

  it("downscale falla en gracia sin canvas (jsdom) en vez de lanzar", async () => {
    class FakeImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      width = 800;
      height = 600;
      set src(_value: string) {
        queueMicrotask(() => this.onload?.());
      }
    }
    vi.stubGlobal("Image", FakeImage);
    try {
      const file = new File(["x"], "foto_dni.jpg", { type: "image/jpeg" });
      await expect(downscaleToDataUrl(file)).resolves.toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
