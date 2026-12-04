/**
 * Bandeja de capturas de la sesión con respaldo en disco del navegador.
 *
 * MOCK-ONLY: las imágenes jamás salen del dispositivo ni se suben a ningún
 * servidor; al backend solo viaja el nombre del archivo (como en producción).
 * Se guarda un dataURL reducido (max 480px JPEG) en memoria + `localStorage`
 * (`votochain:mock-captures`) para sobrevivir a recargas y rebuilds de
 * `pnpm dev` durante el flujo documento → liveness → resumen.
 */
const STORAGE_KEY = "votochain:mock-captures";
const MAX_DIM = 480;

let dniUrl: string | null = null;
let selfieUrl: string | null = null;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readStored(): { dniUrl: string | null; selfieUrl: string | null } | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      dniUrl?: unknown;
      selfieUrl?: unknown;
    };
    return {
      dniUrl: typeof parsed.dniUrl === "string" ? parsed.dniUrl : null,
      selfieUrl: typeof parsed.selfieUrl === "string" ? parsed.selfieUrl : null,
    };
  } catch {
    return null;
  }
}

function writeStored(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ dniUrl, selfieUrl }),
    );
  } catch {
    // Cuota llena o modo privado: sigue funcionando en memoria.
  }
}

export function setDniPreview(url: string | null): void {
  dniUrl = url;
  writeStored();
}

export function setSelfiePreview(url: string | null): void {
  selfieUrl = url;
  writeStored();
}

export function getCaptureTray(): {
  dniUrl: string | null;
  selfieUrl: string | null;
} {
  if (!dniUrl || !selfieUrl) {
    const stored = readStored();
    if (stored) {
      if (!dniUrl) dniUrl = stored.dniUrl;
      if (!selfieUrl) selfieUrl = stored.selfieUrl;
    }
  }
  return { dniUrl, selfieUrl };
}

export function clearCaptureTray(): void {
  dniUrl = null;
  selfieUrl = null;
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Sin almacenamiento: nada que limpiar.
  }
}

/**
 * Reduce una imagen a dataURL JPEG (max `MAX_DIM` px) para no reventar la
 * cuota de `localStorage`. Resuelve `null` si el archivo no se puede leer.
 * Solo navegador.
 */
export function downscaleToDataUrl(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    if (
      typeof window === "undefined" ||
      typeof FileReader === "undefined" ||
      typeof Image === "undefined"
    ) {
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => resolve(null);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(null);
      img.onload = () => {
        try {
          const scale = Math.min(
            1,
            MAX_DIM / Math.max(img.width, img.height),
          );
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(null);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.8));
        } catch {
          resolve(null);
        }
      };
      img.src = String(reader.result ?? "");
    };
    reader.readAsDataURL(file);
  });
}

/** Solo tests: vacía la memoria sin tocar `localStorage`. */
export function __clearMemoryForTests(): void {
  dniUrl = null;
  selfieUrl = null;
}
