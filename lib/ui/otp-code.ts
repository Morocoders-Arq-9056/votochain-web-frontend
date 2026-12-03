/**
 * Semántica posicional del código de un solo uso: tipear reemplaza el
 * dígito de la casilla (nunca duplica), borrar quita en la posición y pegar
 * distribuye desde la casilla enfocada. El dígito ya visible puede venir
 * antepuesto (tipeo sobre la casilla) o el valor puede ser un reemplazo
 * total (autofill SMS): se distingue por longitud.
 */
export function applyOtpDigit(
  value: string,
  index: number,
  raw: string,
  length: number,
): { next: string; advanceTo: number | null } {
  const typed = raw.replace(/\D/g, "");
  if (typed.length === 0) {
    return { next: value.slice(0, index) + value.slice(index + 1), advanceTo: null };
  }
  let fresh: string;
  if (typed.length >= length) {
    fresh = typed.slice(-length);
  } else if (value[index] !== "" && value[index] !== undefined && typed.length > 1) {
    fresh = typed.slice(1);
  } else {
    fresh = typed;
  }
  if (fresh.length <= 1) {
    return {
      next: (value.slice(0, index) + fresh + value.slice(index + 1)).slice(0, length),
      advanceTo: fresh !== "" && index + 1 < length ? index + 1 : null,
    };
  }
  return {
    next: (value.slice(0, index) + fresh).slice(0, length),
    advanceTo: Math.min(index + fresh.length, length - 1),
  };
}
