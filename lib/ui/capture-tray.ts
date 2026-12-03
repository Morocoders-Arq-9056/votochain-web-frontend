/**
 * Bandeja de capturas de la sesión (solo navegador, nunca persiste): el
 * object URL del anverso del DNI y el snapshot de la prueba de vida, para
 * la vista resumen comparativa. Las imágenes jamás salen del dispositivo;
 * al backend solo viaja el nombre del archivo (como en producción).
 */
let dniUrl: string | null = null;
let selfieUrl: string | null = null;

export function setDniPreview(url: string | null): void {
  dniUrl = url;
}

export function setSelfiePreview(url: string | null): void {
  selfieUrl = url;
}

export function getCaptureTray(): { dniUrl: string | null; selfieUrl: string | null } {
  return { dniUrl, selfieUrl };
}

export function clearCaptureTray(): void {
  dniUrl = null;
  selfieUrl = null;
}
