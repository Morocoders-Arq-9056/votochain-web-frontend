import { describe, expect, it } from "vitest";
import {
  clearCaptureTray,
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
});
