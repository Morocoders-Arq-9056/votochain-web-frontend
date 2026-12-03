/**
 * Enlace al explorador blockchain para un hash de transacción. El backend
 * nunca envía URLs (contrato de rutas: el frontend construye destinos desde
 * datos del dominio). Sin base configurada no hay enlace: solo la constancia.
 */
export function explorerTxUrl(
  baseUrl: string | undefined,
  txHash: string,
): string | undefined {
  if (!baseUrl) return undefined;
  return `${baseUrl.replace(/\/+$/, "")}/tx/${txHash}`;
}
