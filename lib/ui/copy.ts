import type { VoteCastErrorCode } from "@/lib/domain/voting/vote-cast-error";
import type { MembershipErrorCode } from "@/lib/domain/membership/membership.vo";

/**
 * Shared UI kernel: all user-facing copy in Spanish (es-PE, treatment of
 * "usted"). One source of truth — components, application services and
 * infrastructure read from here.
 */

export const RECORD_LABEL = "Código de constancia (hash al expandir)";
export const WALLET_WARNING = "Nunca pedir ni mostrar claves";

export const SIGNED_VOTE_PENDING_TITLE = "Su voto firmado aún no cuenta";
export const SIGNED_VOTE_PENDING_DETAIL =
  "Su intención se firmó y está en cola de envío. Solo Confirmado en blockchain cuenta.";
export const SIGNED_VOTE_PENDING_ACTION = "Ver recibo";

export const AUTHORIZATION_GUIDE_TITLE = "Elija una propuesta para autorizarse";
export const AUTHORIZATION_GUIDE_DETAIL =
  "Para votar necesita una autorización vigente. Elija una propuesta abierta y pida la suya.";
export const AUTHORIZATION_GUIDE_CTA = "Ver propuestas";
export const AUTHORIZATION_NOT_MEMBER_REASON =
  "Aún no es miembro de esta comunidad. Pida su registro en el padrón.";
export const CONSUMED_AUTHORIZATION_TITLE = "Ya usó esta autorización";
export const CONSUMED_AUTHORIZATION_DETAIL =
  "La autorización fue consumida al firmar. El voto original se conserva. Consulte su recibo; no vuelva a votar con esta autorización.";

export const LATE_VOTE_TITLE = "Votación cerrada, voto tardío rechazado";
export const LATE_VOTE_DETAIL =
  "La propuesta cerró. No se firmó ni registró este intento. La autorización no permite votar después del cierre.";

export const AUTHORIZATION_EXPIRED_TITLE = "La autorización venció";
export const AUTHORIZATION_EXPIRED_DETAIL =
  "Para votar, solicite una nueva autorización desde el detalle de la propuesta.";
export const AUTHORIZATION_NO_WALLET =
  "Aún no tiene billetera de firma. Solicite su provisión antes de votar.";
export const AUTHORIZATION_COMMUNITY_CLOSED =
  "Su comunidad no admite autorizaciones por ahora. Comuníquese con su administración.";

export const NOT_FOUND_TITLE = "No encontramos ese registro";
export const NOT_FOUND_DETAIL = "Vuelva al inicio e intente de nuevo.";

export const UNAVAILABLE_TITLE = "No pudimos registrar su voto";
export const UNAVAILABLE_DETAIL =
  "Ocurrió un error. Intente de nuevo; su autorización sigue disponible.";

export const UNEXPECTED_TITLE = "Ocurrió un error";
export const UNEXPECTED_DETAIL = "Intente de nuevo en unos minutos.";

export const VOTE_CAST_MESSAGES: Record<VoteCastErrorCode, string> = {
  DOUBLE_VOTE: CONSUMED_AUTHORIZATION_TITLE,
  LATE_VOTE: LATE_VOTE_TITLE,
  AUTHORIZATION_EXPIRED: AUTHORIZATION_EXPIRED_TITLE,
  NOT_FOUND: NOT_FOUND_TITLE,
  UNAVAILABLE: UNAVAILABLE_TITLE,
  UNEXPECTED: UNEXPECTED_TITLE,
};

export const VOTE_CAST_DETAILS: Record<VoteCastErrorCode, string> = {
  DOUBLE_VOTE: CONSUMED_AUTHORIZATION_DETAIL,
  LATE_VOTE: LATE_VOTE_DETAIL,
  AUTHORIZATION_EXPIRED: AUTHORIZATION_EXPIRED_DETAIL,
  NOT_FOUND: NOT_FOUND_DETAIL,
  UNAVAILABLE: UNAVAILABLE_DETAIL,
  UNEXPECTED: UNEXPECTED_DETAIL,
};

export const VOTE_JOURNEY_FAILED_OPEN =
  "Su voto firmado se conserva sin cambios. El sistema reintenta automáticamente. Si la propuesta sigue abierta, pida una autorización nueva para votar.";
export const VOTE_JOURNEY_FAILED_CLOSED =
  "Su voto firmado se conserva sin cambios. El sistema reintenta automáticamente hasta 3 veces. Si se agota el límite, contacte soporte; no vuelva a votar con la misma autorización.";
export const VOTE_JOURNEY_RETRY_AUTH = "Pedir autorización nueva";
export const RECEIPT_AUTO_REFRESH =
  "Actualizamos el estado automáticamente.";

// ---------------------------------------------------------------------------
// Acceso, OTP e Identidad (Figma 03, P1-P12). Usted, sobrio, sin tecnicismos.
// ---------------------------------------------------------------------------

export const ACCESS_BRAND = "VotaChain";
export const ACCESS_PRIVACY = "Privacidad";
export const ACCESS_LEGAL = "Privacidad - Términos";
export const ACCESS_SUPPORT = "Soporte";
export const NAV_HOME = "Inicio";
export const NAV_VOTE = "Votar";
export const NAV_VERIFICATION = "Verificación";
export const NAV_ACCOUNT = "Cuenta";
export const NAV_PADRON = "Padrón";
export const NAV_USERS = "Usuarios";
export const NAV_MENU_LABEL = "Menú";
export const VOTE_GUIDE_TITLE = "Elija una propuesta para votar";
export const VOTE_GUIDE_DETAIL =
  "Para votar necesita una autorización vigente. Elija una propuesta abierta y pida la suya.";
export const VOTE_GUIDE_CTA = "Ver propuestas";
export const ACCESS_CONTEXT_EYEBROW = "Condominio Los Olivos";
export const ACCESS_CONTEXT_TITLE = "Acceso seguro. Participación verificable.";
export const ACCESS_CONTEXT_DETAIL =
  "Cada paso protege su cuenta y la participación de su comunidad. Mantenga sus datos actualizados.";
export const ACCESS_CONTEXT_USER = "María Quispe · Dpto 302 · Datos ficticios · PET (UTC−5)";

export const REGISTER_TITLE = "Cree su cuenta";
export const REGISTER_DESCRIPTION =
  "Use su correo para crear su acceso. Le enviaremos un código de verificación.";
export const REGISTER_PANEL_TITLE = "Registro con correo";
export const REGISTER_PANEL_DETAIL =
  "Su correo se usa solo para verificar su identidad y avisarle de votaciones.";
export const REGISTER_EMAIL_LABEL = "Correo electrónico";
export const REGISTER_PASSWORD_LABEL = "Contraseña";
export const REGISTER_CONSENT =
  "Acepto el tratamiento de mis datos para crear mi cuenta.";
export const REGISTER_SUBMIT = "Crear cuenta";
export const REGISTER_LOGIN_LINK = "Ya tengo cuenta - Iniciar sesión";
export const CONTINUE_LABEL = "Continuar";
export const REGISTER_FOOTNOTE =
  "Al crear su cuenta acepta las condiciones de uso y la política de privacidad.";
export const REGISTER_INVALID_EMAIL = "Revise su correo, parece incompleto.";
export const REGISTER_INVALID_PASSWORD =
  "Su contraseña debe tener de 10 a 16 caracteres y combinar mayúsculas, minúsculas y números, sin espacios al inicio ni al fin.";
export const REGISTER_NETWORK_UNREACHABLE =
  "No hay conexión con el servidor. Verifique que el backend esté en marcha e intente de nuevo.";
export const REGISTER_DUPLICATE =
  "Ese correo ya tiene una cuenta. Inicie sesión o recupere su acceso.";
export const REGISTER_TERMS_REQUIRED =
  "Debe aceptar el tratamiento de datos para continuar.";
export const REGISTER_CREATING = "Estamos creando su cuenta…";
export const REGISTER_CREATED_TITLE = "Cuenta creada";
export const REGISTER_CREATED_DETAIL =
  "Le enviamos un código de 6 dígitos. Ingréselo para verificar su correo.";

export const CHANGE_EMAIL_TITLE = "Cambiar correo";
export const CHANGE_EMAIL_DESCRIPTION =
  "Ingrese su correo nuevo. Le enviaremos un código para verificarlo.";
export const CHANGE_EMAIL_LABEL = "Correo nuevo";
export const CHANGE_EMAIL_SUBMIT = "Guardar y verificar";
export const CHANGE_EMAIL_INVALID = "Revise su correo, parece incompleto.";
export const CHANGE_EMAIL_DUPLICATE =
  "Ese correo ya tiene una cuenta. Use otro.";
export const CHANGE_EMAIL_UNAVAILABLE =
  "No pudimos actualizar su correo. Intente de nuevo.";

export const LOGIN_TITLE = "Inicio de sesión";
export const LOGIN_DESCRIPTION = "Acceda a su comunidad con seguridad.";
export const LOGIN_EMAIL_LABEL = "Correo electrónico";
export const LOGIN_PASSWORD_LABEL = "Contraseña";
export const LOGIN_SUBMIT = "Iniciar sesión";
export const LOGIN_CREATE_ACCOUNT = "Crear cuenta";
export const LOGIN_GOOGLE = "Continuar con Google";
export const LOGIN_RECOVER = "Olvidé mi contraseña";
export const LOGIN_REGISTER_PROMPT = "¿No tiene cuenta?";
export const LOGIN_REGISTER_LINK = "Cree una aquí";
export const LOGIN_FOOTNOTE =
  "También puede usar una identidad externa vinculada a su cuenta.";
export const LOGIN_FAILED =
  "No pudimos validar su acceso. Revise sus datos e intente de nuevo.";
export const LOGIN_WRONG_PASSWORD =
  "Su contraseña es incorrecta. Intente de nuevo.";
export const LOGIN_PASSWORD_REQUIRED = "Ingrese su contraseña.";
export const LOGIN_LOCKED =
  "Bloqueamos su acceso por intentos reiterados. Intente de nuevo en unos minutos.";
export const LOGIN_SUSPENDED =
  "Su cuenta está suspendida. Comuníquese con soporte.";
export const LOGIN_PREVIOUS_SESSION =
  "Usted ya tiene una sesión abierta en otro dispositivo.";
export const LOGIN_OUTSIDE_NOT_LINKED =
  "Su correo aún no tiene una identidad externa vinculada. Ingrese con su correo o vincúlela primero.";
export const LOGIN_NETWORK_UNREACHABLE =
  "No hay conexión con el servidor. Verifique que el backend esté en marcha e intente de nuevo.";
export const LOGIN_CONFIRMED = "Acceso confirmado. Le llevamos a su inicio.";
export const LOGIN_RECOVERY_SENT =
  "Le enviamos instrucciones para recuperar su contraseña.";
export const LOGIN_RECOVERY_FAILED =
  "No pudimos iniciar la recuperación. Intente de nuevo más tarde.";
export const LOGIN_UNVERIFIED_HINT =
  "¿Creó su cuenta y aún no ingresó el código? Verifique su correo para activar su acceso.";
export const LOGIN_CHECKING_STATUS =
  "Verificando el estado de su cuenta…";
export const LOGIN_NO_ACCOUNT =
  "No encontramos una cuenta con ese correo.";
export const LOGIN_CREATE_ACCOUNT_CTA = "Crear cuenta";
export const LOGIN_VERIFY_LINK = "Verificar correo";
export const OTP_PENDING_LOGIN =
  "Su cuenta aún no está activa. Ingrese el código de 6 dígitos para verificar su correo. Si su cuenta ya estaba activa, revise su contraseña e ingrésela de nuevo.";
export const OTP_BACK_TO_LOGIN = "Volver a ingresar";
export const OTP_REENVIADO_LOGIN =
  "Su código anterior ya no era válido. Le enviamos uno nuevo: ingréselo para activar su cuenta.";
export const OTP_EMAIL_CHANGED =
  "Su correo se actualizó. Ingrese el código que le enviamos al correo nuevo.";

export const OTP_TITLE = "Verifique su correo";
export const OTP_DESCRIPTION =
  "Ingrese el código de 6 dígitos que le enviamos.";
export const OTP_NOTICE_TITLE = "Revise su bandeja";
export const OTP_NOTICE_DETAIL =
  "Si no lo ve, revise spam o pida un código nuevo. El código vence en unos minutos.";
export const OTP_VALIDITY = "Vigencia";
export const OTP_ATTEMPTS_LEFT = "intentos restantes";
export const OTP_EXPIRED = "El código expiró";
export const OTP_VERIFY = "Verificar código";
export const OTP_RESEND = "Reenviar código";
export const OTP_RESEND_NOTE =
  "Reenviar invalida el código anterior. Un código confirmado no se puede reutilizar.";
export const OTP_CONFIRMED_TITLE = "Correo verificado";
export const OTP_CONFIRMED_DETAIL =
  "Su correo quedó verificado. Ya puede continuar.";
export const OTP_FAILED = "Ese código no coincide. Revise e intente de nuevo.";
export const OTP_UNAVAILABLE =
  "No hay conexión con el servidor. Verifique que el backend esté en marcha e intente de nuevo.";
export const OTP_INVALIDATED =
  "Ese código ya no es válido porque pidió uno nuevo. Use el último.";
export const OTP_LOCKED =
  "Agotó sus intentos. Pida un código nuevo para continuar.";
export const OTP_RESENT = "Le enviamos un código nuevo.";
export const OTP_RESEND_FAILED =
  "No pudimos enviar un código nuevo. Intente de nuevo.";
export const OTP_AUTO_SENT_HINT =
  "El código se envió al crear su cuenta. Si no lo ve, revise spam o pida uno nuevo.";
export const OTP_VERIFIED_GO_LOGIN =
  "Su correo quedó verificado. Ingrese con su correo y contraseña.";

export const ACCOUNT_EYEBROW = "Miembro / Cuenta y seguridad";
export const ACCOUNT_TITLE = "Cuenta y seguridad";
export const ACCOUNT_DESCRIPTION = "Condominio Los Olivos · Santiago de Surco, Lima";
export const ACCOUNT_PANEL_TITLE = "María Quispe";
export const ACCOUNT_ACTIVE_BADGE = "ACTIVO";
export const ACCOUNT_VERIFIED_BADGE = "CORREO VERIFICADO";
export const ACCOUNT_EMAIL_LABEL = "Correo electrónico";
export const ACCOUNT_ROLES_LABEL = "Roles";
export const ACCOUNT_ROLES_VALUE = "Miembro";
export const ROLE_SYSTEM_ADMIN_LABEL = "Administración del sistema";
export const ROLE_OWNER_LABEL = "Propietaria";
export const ROLE_PRESIDENT_LABEL = "Presidenta";
export const ROLE_BOARD_MEMBER_LABEL = "Vocal";
export const ROLE_NONE_LABEL = "Sin rol asignado";
export const ACCOUNT_EXTERNAL_LABEL = "Identidad externa";
export const ACCOUNT_EXTERNAL_LINKED = "Google · vinculada";
export const ACCOUNT_EXTERNAL_UNLINKED = "Google · no vinculada";
export const ACCOUNT_ACTIONS_TITLE = "Seguridad";
export const ACCOUNT_HISTORY_TITLE = "Historial de accesos";
export const ACCOUNT_CHANGE_PASSWORD = "Cambiar contraseña";
export const ACCOUNT_CHANGE_EMAIL = "Cambiar correo";
export const ACCOUNT_GOOGLE_LINK = "Vincular / desvincular Google";
export const ACCOUNT_GOOGLE_UNLINK = "Desvincular Google";
export const ACCOUNT_GOOGLE_UNLINKED = "Se desvinculó su identidad externa.";
export const ACCOUNT_GOOGLE_UNLINK_FAILED =
  "No pudimos desvincularla. Intente de nuevo.";
export const ACCOUNT_GOOGLE_LINK_INFO =
  "La vinculación con Google aún no está disponible en esta versión. Puede ingresar con su correo y contraseña.";
export const ACCOUNT_SIGN_OUT = "Cerrar sesión";
export const ACCOUNT_PERSON_CODE_LABEL = "Su código de persona";
export const ACCOUNT_PERSON_CODE_DETAIL =
  "Compártalo con su administración para que le registre en el padrón de su comunidad.";
export const ACCOUNT_PERSON_CODE_COPY = "Copiar código";
export const ACCOUNT_PERSON_CODE_COPIED = "Código copiado.";
export const ACCOUNT_ACCESS_TITLE = "Sus accesos";
export const ACCOUNT_ACCESS_PADRON = "Padrón de su comunidad";
export const ACCOUNT_ACCESS_PADRON_DETAIL =
  "Active, suspenda y gestione roles de las membresías.";
export const ACCOUNT_ACCESS_PROPOSALS = "Propuestas y votaciones";
export const ACCOUNT_ACCESS_PROPOSALS_DETAIL =
  "Cree borradores, abra votaciones y consulte el escrutinio.";
export const ACCOUNT_ACCESS_USERS = "Personas usuarias y roles";
export const ACCOUNT_ACCESS_USERS_DETAIL =
  "Gestione accesos de administración del sistema.";
export const ACCOUNT_ACCESS_JOIN = "Únase a una comunidad";
export const ACCOUNT_ACCESS_JOIN_DETAIL =
  "Elija su comunidad y pida su ingreso al padrón.";
export const ACCOUNT_ACCESS_PENDING = "Su solicitud está pendiente";
export const ACCOUNT_ACCESS_PENDING_DETAIL =
  "La directiva la revisará pronto. Mientras tanto no puede votar.";
export const ACCOUNT_PASSWORD_CHANGED =
  "Su contraseña se actualizó. Las demás sesiones se cerraron.";
export const ACCOUNT_EMAIL_PENDING =
  "Su nuevo correo está pendiente de verificación.";
export const ACCOUNT_NO_HISTORY = "Aún no hay movimientos en su cuenta.";
export const ACCOUNT_SECURITY_ERROR =
  "No pudimos completar esa acción de seguridad. Intente de nuevo.";
export const ACCOUNT_SUSPENDED_DETAIL =
  "Su cuenta está suspendida. No puede votar hasta rehabilitarla.";
export const ACCOUNT_UNVERIFIED_EMAIL =
  "Su correo aún no está verificado. Verifíquelo para continuar.";

export const USERS_TITLE = "Personas usuarias";export const USERS_DESCRIPTION =
  "Busque, filtre y gestione accesos y roles.";
export const USERS_SEARCH_LABEL = "Buscar por nombre o correo";
export const USERS_ROLE_FILTER = "Rol";
export const USERS_STATUS_FILTER = "Estado";
export const USERS_EMPTY = "No encontramos personas con ese criterio.";
export const USERS_LOADING = "Estamos cargando la lista…";
export const USERS_ERROR =
  "No pudimos cargar la lista. Intente de nuevo.";
export const USERS_UPDATED = "Acceso actualizado correctamente.";
export const USERS_VIEW_PROFILE = "Ver perfil";
export const USERS_ROLE_ADMIN_LABEL = "Administrador";
export const USERS_ROLE_MEMBER_LABEL = "Miembro";
export const USERS_PROFILE_TITLE = "Perfil de persona usuaria";
export const USERS_PROFILE_MANAGED = "Acceso administrado por su comunidad.";
export const USERS_ACTION_GRANT_ADMIN = "Dar rol de administración";
export const USERS_ACTION_REVOKE_ADMIN = "Quitar rol de administración";
export const USERS_ACTION_SUSPEND = "Suspender acceso";
export const USERS_ACTION_REINSTATE = "Rehabilitar acceso";

export const REQUEST_CODE_TITLE = "Solicite su código";
export const REQUEST_CODE_DESCRIPTION =
  "Le enviaremos un código de un solo uso para continuar.";
export const REQUEST_CODE_SENT_TITLE = "Código enviado";
export const REQUEST_CODE_SENT_DETAIL =
  "Revise su correo. El código vence en unos minutos y solo sirve una vez.";
export const REQUEST_CODE_SUBMIT = "Enviar código";
export const REQUEST_CODE_NO_CONTACT =
  "No tenemos un medio de contacto válido para usted. Actualice su correo.";
export const REQUEST_CODE_SENDING = "Estamos enviando su código…";
export const REQUEST_CODE_ERROR =
  "No pudimos enviar el código. Intente de nuevo.";

export const ENTER_CODE_TITLE = "Ingrese su código";
export const ENTER_CODE_LOADING = "Cargando verificación…";
export const ENTER_CODE_DESCRIPTION =
  "Use el código de 6 dígitos que le enviamos para continuar.";
export const ENTER_CODE_RECOVERY_VERIFIED =
  "Verificamos su identidad. Ya puede crear una contraseña nueva.";
export const NEW_SECRET_TITLE = "Cree su contraseña nueva";
export const NEW_SECRET_DESCRIPTION =
  "Ingrese la clave que usará desde ahora para acceder.";
export const NEW_SECRET_LABEL = "Contraseña nueva";
export const NEW_SECRET_SUBMIT = "Guardar contraseña";
export const NEW_SECRET_SAVED =
  "Contraseña actualizada. Ingrese con su clave nueva.";
export const NEW_SECRET_FAILED =
  "No pudimos guardar su contraseña. Pida un código nuevo e intente de nuevo.";

export const DOCUMENT_TITLE = "Verifique su documento";
export const DOCUMENT_DESCRIPTION =
  "Suba fotos nítidas de su documento para validar su identidad.";
export const DOCUMENT_NOTICE_TITLE = "Cuide la calidad de la foto";
export const DOCUMENT_NOTICE_DETAIL =
  "Evite reflejos, recortes y fotos borrosas. El documento debe estar vigente.";
export const DOCUMENT_TYPE_LABEL = "Tipo de documento";
export const DOCUMENT_FRONT_TITLE = "Anverso del documento";
export const DOCUMENT_BACK_TITLE = "Reverso del documento";
export const DOCUMENT_UPLOAD = "Subir foto";
export const DOCUMENT_SUBMIT = "Enviar documentos";
export const DOCUMENT_NAME_HINT =
  "Para la demo el veredicto depende del nombre: foto_dni aprueba; foto_borrosa, foto_recortada, foto_vencida o foto_nocoincide fallan.";
export const DOCUMENT_NO_FILE = "Elija una foto para cada casilla.";
export const DOCUMENT_CONSENT =
  "Acepto el tratamiento de mi documento para verificar mi identidad.";
export const DOCUMENT_SENDING = "Estamos enviando sus documentos…";
export const DOCUMENT_SENT_TITLE = "Documentos recibidos";
export const DOCUMENT_SENT_DETAIL =
  "Revisaremos sus documentos y le avisaremos el resultado.";
export const DOCUMENT_NO_MEMBERSHIP =
  "Usted aún no tiene membresía activa para este proceso.";
export const DOCUMENT_NO_PERMISSION =
  "No tiene permiso para subir documentos en este momento.";
export const DOCUMENT_VALIDATION_ERROR =
  "Falta el reverso o alguna foto. Complete las tres fotos para continuar.";

export const DOCUMENT_RESULT_TITLE = "Resultado de su documento";export const DOCUMENT_MATCH_TITLE = "Sus datos coinciden";
export const DOCUMENT_MATCH_DETAIL =
  "Su documento pasó la revisión. Ya puede continuar con la verificación biométrica.";
export const DOCUMENT_CONTINUE = "Continuar";
export const DOCUMENT_REEXAMINE = "Solicitar reexamen";
export const DOCUMENT_REEXAMINED =
  "Reexamen solicitado. Revise el resultado actualizado.";
export const DOCUMENT_REEXAMINE_FAILED =
  "No pudimos solicitar el reexamen. Intente de nuevo.";
export const DOCUMENT_REFRESH = "Actualizar estado";
export const DOCUMENT_NO_EXAMINATION =
  "Aún no hay un examen para ese documento.";
export const DOCUMENT_BACK_TO_UPLOAD = "Volver a subir documentos";
export const DOCUMENT_UNDER_REVIEW =
  "Sus documentos están en revisión. Le avisaremos cuando terminen.";
export const DOCUMENT_MISMATCH =
  "Sus datos no coinciden con el padrón. Revise y vuelva a intentarlo.";
export const DOCUMENT_EXPIRED_DOC =
  "Su documento está vencido. Suba uno vigente.";
export const DOCUMENT_UNREADABLE_BLURRY =
  "La foto está borrosa. Retome la foto con buena luz.";
export const DOCUMENT_UNREADABLE_GLARE =
  "La foto tiene reflejo. Retome la foto sin flash.";
export const DOCUMENT_UNREADABLE_CROPPED =
  "La foto está recortada. Incluya el documento completo.";
export const DOCUMENT_UNREADABLE_WRONG_TYPE =
  "El tipo de documento no corresponde. Elija el tipo correcto.";

export const BIOMETRIC_TITLE = "Cree su referencia biométrica";
export const BIOMETRIC_DESCRIPTION =
  "Usaremos su rostro solo para verificar que es usted al votar.";
export const BIOMETRIC_GUIDE = "Centre su rostro en el óvalo y mire al frente.";
export const BIOMETRIC_PRIVACY =
  "No guardamos fotos, solo una referencia técnica cifrada.";
export const BIOMETRIC_CAPTURE = "Tomar referencia";
export const BIOMETRIC_RETRY = "Reintentar";
export const BIOMETRIC_PROCESSING =
  "Estamos procesando su referencia. No cierre esta pantalla.";
export const BIOMETRIC_CREATED = "Referencia creada. Ya puede votar.";
export const BIOMETRIC_NO_PERMISSION =
  "Necesita permitir la cámara para continuar.";
export const BIOMETRIC_NO_DOCUMENT =
  "Primero valide su documento para crear su referencia.";

export const LIVENESS_TITLE = "Verifique que es usted";
export const LIVENESS_DESCRIPTION =
  "Siga la instrucción en pantalla sin moverse de su lugar.";
export const LIVENESS_LOOK = "Mire al frente";
export const LIVENESS_BLINK = "Parpadee despacio";
export const LIVENESS_TURN = "Gire levemente su rostro";
export const LIVENESS_COMPARING =
  "Estamos comparando con su referencia. Espere un momento.";
export const LIVENESS_VERIFIED = "Verificamos que es usted. Ya puede votar.";
export const LIVENESS_NOT_VERIFIED =
  "No pudimos verificarle. Intente de nuevo con buena luz.";
export const LIVENESS_EXPIRED_PRUEBA =
  "La prueba venció. Inicie una verificación nueva.";
export const LIVENESS_CONSENT =
  "Acepto el tratamiento de mi biometría para esta verificación.";
export const LIVENESS_START = "Iniciar verificación";
export const LIVENESS_CONTINUE = "Continuar";
export const LIVENESS_CAPTURE = "Capturar selfie";
export const LIVENESS_RETAKE = "Repetir captura";
export const LIVENESS_REQUESTING_CAMERA = "Solicitando acceso a su cámara…";
export const LIVENESS_RETRY_CAMERA = "Reintentar cámara";
export const LIVENESS_CAMERA_UNSUPPORTED =
  "Su navegador no permite usar la cámara aquí. Abra con localhost o HTTPS.";
export const LIVENESS_CAMERA_DENIED =
  "No pudimos acceder a su cámara. Revise el permiso del navegador o suba una foto.";
export const LIVENESS_SUMMARY_TITLE = "Revise su verificación";
export const LIVENESS_SUMMARY_DETAIL =
  "Compare el recorte de su documento con su captura. Si es usted, confirme para continuar.";
export const LIVENESS_DNI_LABEL = "Documento (recorte)";
export const LIVENESS_SELFIE_LABEL = "Prueba de vida (captura)";
export const LIVENESS_CONFIRM_SUMMARY = "Confirmar y continuar";
export const LIVENESS_NO_DNI =
  "Aún no tenemos su documento. Súbalo para comparar con su captura.";
export const LIVENESS_BACK_TO_DOCUMENT = "Volver al documento";

export const VERIFICATION_STATUS_TITLE = "Su verificación";
export const VERIFICATION_ACTIVE_TITLE = "Su referencia está activa";
export const VERIFICATION_ACTIVE_DETAIL =
  "Puede votar mientras su referencia siga vigente.";
export const VERIFICATION_GO_VOTE = "Ir a votar";
export const VERIFICATION_NONE =
  "Usted aún no tiene referencia biométrica. Cree una para votar.";
export const VERIFICATION_FRESH = "Su verificación está vigente.";
export const VERIFICATION_STALE =
  "Su verificación venció. Realice una prueba de vida nueva.";
export const VERIFICATION_NO_HISTORY =
  "Aún no hay verificaciones registradas.";

export const TALLY_TITLE = "Cierre y escrutinio";
export const TALLY_ONLY_CONFIRMED_TITLE = "Solo votos Confirmados cuentan";
export const TALLY_ONLY_CONFIRMED_DETAIL =
  "No se cuentan autorizaciones, firmas, votos en cola ni enviados. El escrutinio es solo sobre Confirmados en blockchain.";
export const TALLY_AUDIT_TITLE = "Auditoría del proceso";
export const TALLY_CLOSE_STEP_1_TITLE = "¿Cerrar la propuesta?";
export const TALLY_CLOSE_STEP_1_DETAIL =
  "Paso 1 de 2. Dejará de recibir votos; se iniciará el escrutinio automático.";
export const TALLY_CLOSE_STEP_2_TITLE = "Confirme el cierre irreversible";
export const TALLY_CLOSE_STEP_2_DETAIL =
  "Paso 2 de 2. Entiendo que el cierre es irreversible y solo los votos Confirmados se contarán.";
export const TALLY_REASON_LABEL = "Motivo del cierre";
export const TALLY_CLOSE_CONFIRM = "Cerrar propuesta";
export const TALLY_CLOSE_CANCEL = "Volver";
export const TALLY_CLOSED = "Propuesta cerrada. Escrutinio registrado.";
export const TALLY_OPTION_SI_LABEL = "Sí";
export const TALLY_OPTION_NO_LABEL = "No";
export const TALLY_OPTION_ABSTENCION_LABEL = "Abstención";
export const TALLY_FROZEN_RULE_SERVER =
  "Escrutinio del servidor sobre votos Confirmados; el padrón de elegibles lo define su comunidad.";
export const NAV_ADMIN_PANEL = "Panel";
export const NAV_ADMIN_PADRON = "Padrón";
export const NAV_ADMIN_PROPOSALS = "Propuestas";
export const NAV_ADMIN_COMMUNITY = "Comunidad";

// ---------------------------------------------------------------------------
// Propuestas y ciclo de votación (P21-P23). Usted, sobrio, sin tecnicismos.
// ---------------------------------------------------------------------------

export const PROPOSALS_TITLE = "Propuestas de su comunidad";
export const PROPOSALS_DESCRIPTION =
  "Solo las propuestas abiertas admiten autorización y voto.";
export const PROPOSALS_EMPTY = "Aún no hay propuestas en esta comunidad.";
export const PROPOSALS_LOADING = "Estamos cargando las propuestas.";
export const PROPOSALS_ERROR = "No pudimos cargar las propuestas. Intente de nuevo.";
export const PROPOSALS_DETAIL_TITLE = "Detalle de propuesta";
export const PROPOSALS_DRAFT_TITLE = "Crear borrador";
export const PROPOSALS_DRAFT_DETAIL =
  "El borrador no es visible para votantes hasta que se abra.";
export const PROPOSALS_COMMUNITY_LABEL = "Comunidad";
export const PROPOSALS_OPTIONS_LABEL = "Opciones (una por línea)";
export const PROPOSALS_OPTIONS_HINT = "Escriba al menos dos opciones, una por línea.";
export const PROPOSALS_DRAFT_SUBMIT = "Crear borrador";
export const PROPOSALS_OPEN_SUBMIT = "Abrir votación";
export const PROPOSALS_REQUEST_AUTH = "Pedir autorización";
export const PROPOSALS_VIEW_TALLY = "Ver escrutinio";
export const PROPOSALS_VOTER_PREFIX = "Votante";
export const PROPOSALS_RULE_PREFIX = "Regla congelada";
export const PROPOSALS_NO_RULE = "Sin regla congelada aún";
export const PROPOSALS_DRAFT_CREATED = "Borrador creado.";
export const PROPOSALS_OPENED = "Propuesta abierta. Ya admite autorizaciones.";
export const PROPOSALS_VIEW_DETAIL = "Ver detalle";
export const PROPOSALS_SAVE_ERROR = "No pudimos guardar la propuesta";
export const PROPOSALS_NOT_ALLOWED =
  "Solo la directiva de su comunidad puede crear y abrir votaciones.";
export const PROPOSALS_COMMUNITY_CLOSED =
  "Su comunidad no acepta propuestas por ahora. Comuníquese con su administración.";
export const PROPOSAL_001_TITLE = "Mantenimiento de áreas comunes";
export const PROPOSAL_001_SUMMARY =
  "Cuota extraordinaria para el mantenimiento de áreas comunes del condominio.";
export const PROPOSAL_002_TITLE = "Elección de junta directiva";
export const PROPOSAL_002_SUMMARY =
  "Renovación de la junta directiva para el periodo 2026-2027.";
export const PROPOSAL_003_TITLE = "Ampliación del presupuesto";
export const PROPOSAL_003_SUMMARY =
  "Voto decisivo: ampliación del presupuesto anual de seguridad.";
export const EXPLORER_TITLE = "Constancia en cadena";
export const EXPLORER_DEMO_NOTE =
  "Entorno de demostración: esta cadena es simulada por el mock. Con el backend real aquí se ve el explorador público.";
export const EXPLORER_BLOCK_LABEL = "Bloque";
export const EXPLORER_TX_LABEL = "Transacción";
export const EXPLORER_SIGNER_LABEL = "Firmante";
export const EXPLORER_PROPOSAL_LABEL = "Propuesta";
export const EXPLORER_CHOICE_LABEL = "Opción";
export const EXPLORER_STATUS_LABEL = "Estado";
export const EXPLORER_SIGNATURE_LABEL = "Firma digital (simulada)";
export const EXPLORER_VIEW_RECEIPT = "Ver mi constancia";
export const EXPLORER_NOT_FOUND = "No encontramos esa transacción.";

// ---------------------------------------------------------------------------
// Permisos y privacidad (P29, Ley 29733). Usted, sobrio, sin tecnicismos.
// ---------------------------------------------------------------------------

export const CONSENT_TITLE = "Mis permisos";
export const CONSENT_DESCRIPTION =
  "Usted decide para qué usamos sus datos. Puede retirar cada permiso cuando quiera.";
export const CONSENT_EMAIL_LABEL = "Avisos por correo";
export const CONSENT_EMAIL_DETAIL =
  "Le escribimos para verificar su cuenta y recuperar su acceso.";
export const CONSENT_BIOMETRIC_LABEL = "Tratamiento de su biometría";
export const CONSENT_BIOMETRIC_DETAIL =
  "Usamos su rostro solo para verificar que es usted al votar.";
export const CONSENT_GRANTED = "Otorgado";
export const CONSENT_REVOKED = "Retirado";
export const CONSENT_UPDATED = "Su permiso se actualizó.";
export const CONSENT_ERROR = "No pudimos actualizar su permiso. Intente de nuevo.";
export const CONSENT_LOADING = "Estamos cargando sus permisos.";

export const ERASURE_TITLE = "Eliminar mis datos";
export const ERASURE_DESCRIPTION =
  "Puede pedir que borremos sus datos personales (Ley 29733). Su voto ya emitido se conserva anonimizado para la auditoría.";
export const ERASURE_SUBMIT = "Solicitar eliminación";
export const ERASURE_REQUESTED_DETAIL =
  "Recibimos su solicitud. Para continuar debe confirmarla: es irreversible.";
export const ERASURE_CONFIRM = "Sí, eliminar mis datos";
export const ERASURE_CANCEL = "Cancelar";
export const ERASURE_CONFIRMED_DETAIL =
  "Su solicitud quedó confirmada. Cada responsable la procesa por su lado.";
export const ERASURE_PENDING_LABEL = "En proceso";
export const ERASURE_CONFIRMED_LABEL = "Procesado";
export const ERASURE_COMPLETED =
  "Su solicitud se completó. Sus datos personales fueron eliminados.";
export const ERASURE_FAILED =
  "No pudimos procesar su solicitud. Intente de nuevo.";
export const ERASURE_ALREADY_OPEN =
  "Usted ya tiene una solicitud abierta. Complétela antes de pedir otra.";
export const ERASURE_OWNERS: Record<string, string> = {
  biometric: "Biometría",
  wallet: "Billetera de firma",
  membership: "Padrón",
  notifications: "Avisos",
};

// ---------------------------------------------------------------------------
// Padrón y membresías (P17-P20). Usted, sobrio, sin tecnicismos.
// ---------------------------------------------------------------------------

export const ROSTER_TITLE = "Padrón de la comunidad";
export const ROSTER_DESCRIPTION =
  "Solo las membresías activas cuentan para el quórum.";
export const ROSTER_EMPTY = "Aún no hay membresías activas en esta comunidad.";
export const ROSTER_LOADING = "Estamos cargando el padrón.";
export const ROSTER_ERROR = "No pudimos cargar el padrón. Intente de nuevo.";
export const ROSTER_COUNT = "miembros activos";
export const ROSTER_ACTIVE_TITLE = "Activas";
export const ROSTER_PENDING_TITLE = "Solicitudes pendientes";
export const ROSTER_PENDING_EMPTY = "Sin solicitudes pendientes.";
export const ROSTER_CHOOSE_TITLE = "Elija una comunidad";
export const ROSTER_CHOOSE_EMPTY = "Aún no hay comunidades registradas.";
export const ROSTER_VIEW_DETAIL = "Ver miembro";
export const ROSTER_COL_MEMBER = "Miembro";
export const ROSTER_COL_STATUS = "Estado";
export const ROSTER_COL_ROLE = "Rol en la comunidad";
export const ROSTER_COL_UNIT = "Unidad";

export const MEMBERSHIP_MESSAGES: Record<MembershipErrorCode, string> = {
  NOT_FOUND: "No encontramos ese registro",
  ALREADY_MEMBER: "Ya existe una membresía vigente para este par",
  NOT_ALLOWED: "Solo la directiva puede registrar a otras personas",
  ILLEGAL_TRANSITION: "Esa transición no está permitida en su estado actual",
  ROLE_REQUIRES_ACTIVE: "El rol requiere una membresía activa",
  COMMUNITY_CLOSED: "Su comunidad no acepta miembros por ahora",
  TERMINAL: "Esa membresía ya terminó y no admite cambios",
  UNAVAILABLE: "No pudimos registrar el cambio",
  UNEXPECTED: "Ocurrió un error",
};

export const MEMBERSHIP_DETAILS: Record<MembershipErrorCode, string> = {
  NOT_FOUND: "Vuelva al inicio e intente de nuevo.",
  ALREADY_MEMBER: "Revise el padrón antes de registrar de nuevo.",
  NOT_ALLOWED: "Pida su propio registro con “Solicitar unirme”.",
  ILLEGAL_TRANSITION: "Consulte el estado actual en el padrón.",
  ROLE_REQUIRES_ACTIVE: "Active primero la membresía.",
  COMMUNITY_CLOSED: "Comuníquese con su administración.",
  TERMINAL: "El historial se conserva para auditoría.",
  UNAVAILABLE: "Intente de nuevo en unos minutos.",
  UNEXPECTED: "Intente de nuevo en unos minutos.",
};

export const MEMBER_DETAIL_EYEBROW = "Padrón / Membresía";
export const MEMBER_DETAIL_TITLE = "Detalle de membresía";
export const MEMBER_ELIGIBLE = "Elegible para votar";
export const MEMBER_NOT_ELIGIBLE = "No elegible";
export const MEMBER_PERSON_LABEL = "Persona";
export const MEMBER_PERSON_HINT = "Código de persona (lo ve en su Cuenta).";
export const MEMBER_COMMUNITY_LABEL = "Comunidad";
export const MEMBER_STATUS_LABEL = "Estado";
export const MEMBER_ROLE_LABEL = "Rol en la comunidad";
export const MEMBER_UNIT_LABEL = "Unidad";
export const MEMBER_REASON_LABEL = "Motivo";
export const MEMBER_REASON_REQUIRED = "Indique el motivo para continuar.";
export const MEMBER_UPDATED = "Membresía actualizada.";
export const MEMBER_REGISTER_TITLE = "Registrar membresía";
export const MEMBER_REGISTER_DESCRIPTION =
  "Ingrese el identificador de la persona. La comunidad es la del padrón en pantalla.";
export const MEMBER_REGISTER_SUBMIT = "Registrar";
export const MEMBER_REGISTERED = "Membresía registrada.";
export const MEMBER_JOIN_TITLE = "Solicitar unirme a esta comunidad";
export const MEMBER_JOIN_DETAIL =
  "Pida su ingreso: quedará pendiente hasta que la directiva la apruebe.";
export const MEMBER_JOIN_SUBMIT = "Solicitar unirme";
export const MEMBER_JOIN_REQUESTED = "Solicitud enviada. Quedó pendiente de aprobación.";
export const MEMBER_JOIN_FAILED = "No pudimos enviar su solicitud. Intente de nuevo.";
export const MEMBER_OWN_REQUEST_TITLE = "Unirse a esta comunidad";
export const MEMBER_OWN_REQUEST_DETAIL =
  "Envía tu solicitud con un toque. La administración la aprueba en el padrón.";
export const MEMBER_OWN_REQUEST_SUBMIT = "Solicitar unirme";
export const MEMBER_OWN_REQUEST_SENT =
  "Solicitud enviada. Está pendiente de aprobación.";
export const MEMBER_OWN_REQUEST_PENDING =
  "Tu solicitud está pendiente de aprobación.";
export const MEMBER_OWN_REQUEST_INACTIVE =
  "Tu membresía no está activa. Comunícate con tu administración.";
export const MEMBER_TRANSITION_LABELS: Record<string, string> = {
  activate: "Activar",
  markDelinquent: "Marcar moroso",
  clearDelinquency: "Limpiar morosidad",
  suspend: "Suspender",
  reinstate: "Rehabilitar",
  terminate: "Terminar",
  assignUnit: "Asignar unidad",
  assignRole: "Asignar rol",
};
