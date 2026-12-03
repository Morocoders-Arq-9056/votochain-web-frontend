/**
 * Frontend-owned route map. The backend returns domain data only
 * (ids, statuses, codes) — never URLs. Every navigation in `app/`
 * and `components/` must build its target through this module;
 * no hardcoded route literals outside of it.
 */
export const routes = {
  home: () => "/",
  login: (input?: { verificado?: boolean }) =>
    input?.verificado ? "/login?verificado=1" : "/login",
  registro: () => "/registro",
  verificarCorreo: (input?: {
    email?: string;
    motivo?: "pendiente" | "reenviado" | "cambiado";
  }) => {
    const params = new URLSearchParams();
    if (input?.email) params.set("email", input.email);
    if (input?.motivo) params.set("motivo", input.motivo);
    const query = params.toString();
    return query ? `/verificar-correo?${query}` : "/verificar-correo";
  },
  ingresarCodigo: (input?: {
    purpose?: "vote" | "recovery";
    email?: string;
  }) => {
    const params = new URLSearchParams();
    if (input?.purpose) params.set("purpose", input.purpose);
    if (input?.email) params.set("email", input.email);
    const query = params.toString();
    return query ? `/ingresar-codigo?${query}` : "/ingresar-codigo";
  },
  solicitarCodigo: () => "/solicitar-codigo",
  cuenta: () => "/cuenta",
  cambiarCorreo: () => "/cambiar-correo",
  usuarios: () => "/usuarios",
  votar: (input?: { authorization?: string; proposal?: string; validUntil?: string }) => {
    const params = new URLSearchParams();
    if (input?.authorization) params.set("authorization", input.authorization);
    if (input?.proposal) params.set("proposal", input.proposal);
    if (input?.validUntil) params.set("validUntil", input.validUntil);
    const query = params.toString();
    return query ? `/votar?${query}` : "/votar";
  },
  propuestas: () => "/propuestas",
  propuesta: (id: string) => `/propuestas/${id}`,
  autorizacion: (input?: { proposal?: string }) => {
    const params = new URLSearchParams();
    if (input?.proposal) params.set("proposal", input.proposal);
    const query = params.toString();
    return query ? `/autorizacion?${query}` : "/autorizacion";
  },
  cierre: (id: string) => `/cierre/${id}`,
  recibo: (voteId: string) => `/recibo/${voteId}`,
  padron: () => "/padron",
  membresia: (id: string) => `/padron/${encodeURIComponent(id)}`,
  permisos: () => "/permisos",
  documento: () => "/documento",
  documentoResultado: (input?: { documentRef?: string }) => {
    const params = new URLSearchParams();
    if (input?.documentRef) params.set("documentRef", input.documentRef);
    const query = params.toString();
    return query ? `/documento/resultado?${query}` : "/documento/resultado";
  },
  biometria: () => "/biometria",
  pruebaDeVida: () => "/prueba-de-vida",
  miVerificacion: () => "/mi-verificacion",
} as const;

export type AppRoute = keyof typeof routes;
