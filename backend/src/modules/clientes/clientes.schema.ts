import { z } from 'zod';

const EMAIL_ESTANDAR_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

const TELEFONO_10_DIGITOS_REGEX = /^\d{10}$/;

function esEmailEstandarValido(valor: string): boolean {
  if (!EMAIL_ESTANDAR_REGEX.test(valor)) return false;
  if (valor.includes('..')) return false;
  const [local] = valor.split('@');
  if (!local || local.startsWith('.') || local.endsWith('.')) return false;
  return true;
}

export const idParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: 'El id debe ser un número entero' })
    .int('El id debe ser un número entero')
    .positive('El id debe ser positivo'),
});

export const listarClientesQuerySchema = z.object({
  q: z.string().trim().max(100, 'La búsqueda no puede superar 100 caracteres').optional(),
  page: z.coerce
    .number({ invalid_type_error: 'La página debe ser un entero' })
    .int('La página debe ser un entero')
    .min(1, 'La página mínima es 1')
    .optional(),
  limit: z.coerce
    .number({ invalid_type_error: 'El límite debe ser un entero' })
    .int('El límite debe ser un entero')
    .min(1, 'El límite mínimo es 1')
    .max(100, 'El límite máximo es 100')
    .optional(),
  orden: z.enum(['recientes', 'nombre_asc', 'empresa_asc']).optional(),
});

export const clientePayloadSchema = z
  .object({
    nombre_completo: z
      .string({
        required_error: 'El nombre completo es obligatorio. Ingresa nombre y apellido.',
        invalid_type_error: 'El nombre completo debe ser una cadena de texto.',
      })
      .trim()
      .min(1, 'El nombre completo es obligatorio. Ingresa nombre y apellido.')
      .max(120, 'El nombre completo no puede superar 120 caracteres.'),
    email: z
      .string({
        required_error: 'El correo electrónico es obligatorio.',
        invalid_type_error: 'El correo electrónico debe ser una cadena de texto.',
      })
      .trim()
      .min(1, 'El correo electrónico es obligatorio.')
      .max(160, 'El correo electrónico no puede superar 160 caracteres.')
      .refine(esEmailEstandarValido, {
        message:
          'El correo electrónico no tiene un formato válido (ejemplo: nombre@empresa.com).',
      })
      .transform((valor) => valor.toLowerCase()),
    telefono: z
      .union([
        z.string({ invalid_type_error: 'El teléfono debe ser una cadena de texto.' }),
        z.null(),
      ])
      .optional()
      .transform((valor) => {
        if (valor == null) return null;
        const limpio = valor.trim();
        return limpio.length === 0 ? null : limpio;
      })
      .refine((valor) => valor === null || TELEFONO_10_DIGITOS_REGEX.test(valor), {
        message:
          'El teléfono debe contener exactamente 10 dígitos numéricos, sin letras ni espacios.',
      }),
    empresa: z
      .string({
        required_error: 'La empresa es obligatoria. Indica el nombre de la empresa.',
        invalid_type_error: 'La empresa debe ser una cadena de texto.',
      })
      .trim()
      .min(1, 'La empresa es obligatoria. Indica el nombre de la empresa.')
      .max(120, 'La empresa no puede superar 120 caracteres.'),
  })
  .strict();

export type IdParamValidado = z.infer<typeof idParamSchema>;
export type ListarClientesQueryValidado = z.infer<typeof listarClientesQuerySchema>;
export type ClientePayloadValidado = z.infer<typeof clientePayloadSchema>;
