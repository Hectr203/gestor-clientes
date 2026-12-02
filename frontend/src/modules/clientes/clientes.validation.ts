import type {
  ClienteFormValues,
  ClientePayload,
  ErroresFormulario,
} from './clientes.types.ts';

const EMAIL_ESTANDAR_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
const TELEFONO_10_DIGITOS_REGEX = /^\d{10}$/;

function esEmailEstandarValido(email: string): boolean {
  if (!EMAIL_ESTANDAR_REGEX.test(email)) return false;
  if (email.includes('..')) return false;
  const [local] = email.split('@');
  if (!local || local.startsWith('.') || local.endsWith('.')) return false;
  return true;
}

export function sanitizarTelefonoInput(valor: string): string {
  return valor.replace(/\D/g, '').slice(0, 10);
}

export function validarFormularioCliente(valores: ClienteFormValues): ErroresFormulario {
  const errores: ErroresFormulario = {};

  const nombre = valores.nombre_completo.trim();
  if (!nombre) {
    errores.nombre_completo =
      'El nombre completo es obligatorio. Ingresa nombre y apellido.';
  } else if (nombre.length > 120) {
    errores.nombre_completo = 'El nombre completo no puede superar los 120 caracteres.';
  }

  const email = valores.email.trim();
  if (!email) {
    errores.email = 'El correo electrónico es obligatorio.';
  } else if (email.length > 160) {
    errores.email = 'El correo electrónico no puede superar los 160 caracteres.';
  } else if (!esEmailEstandarValido(email)) {
    errores.email =
      'El correo electrónico no tiene un formato válido. Ejemplo: nombre@empresa.com.';
  }

  const telefono = valores.telefono.trim();
  if (telefono.length > 0) {
    if (!/^\d+$/.test(telefono)) {
      errores.telefono =
        'El teléfono solo permite números (exactamente 10 dígitos).';
    } else if (telefono.length < 10) {
      errores.telefono = `El teléfono debe tener exactamente 10 dígitos (ingresaste ${telefono.length} de 10).`;
    } else if (!TELEFONO_10_DIGITOS_REGEX.test(telefono)) {
      errores.telefono = 'El teléfono no puede tener más de 10 dígitos.';
    }
  }

  const empresa = valores.empresa.trim();
  if (!empresa) {
    errores.empresa = 'La empresa es obligatoria. Indica el nombre de la empresa.';
  } else if (empresa.length > 120) {
    errores.empresa = 'La empresa no puede superar los 120 caracteres.';
  }

  return errores;
}

export function tieneErrores(errores: ErroresFormulario): boolean {
  return Object.values(errores).some((mensaje) => Boolean(mensaje));
}

export function normalizarPayloadCliente(valores: ClienteFormValues): ClientePayload {
  const telefonoLimpio = valores.telefono.trim();
  return {
    nombre_completo: valores.nombre_completo.trim(),
    email: valores.email.trim().toLowerCase(),
    telefono: telefonoLimpio.length === 0 ? null : telefonoLimpio,
    empresa: valores.empresa.trim(),
  };
}
