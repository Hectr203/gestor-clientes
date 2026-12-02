import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { ValidationError } from '../errors/app-error.js';

export interface DatosValidados {
  body?: unknown;
  params?: unknown;
  query?: unknown;
}

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      validado?: DatosValidados;
    }
  }
}

interface EsquemasValidacion {
  body?: ZodTypeAny;
  params?: ZodTypeAny;
  query?: ZodTypeAny;
}

export function validar(esquemas: EsquemasValidacion) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const validado: DatosValidados = {};
    const detalles: Array<{ campo: string; mensaje: string }> = [];

    const secciones: Array<keyof EsquemasValidacion> = ['params', 'query', 'body'];

    for (const seccion of secciones) {
      const schema = esquemas[seccion];
      if (!schema) continue;

      const resultado = schema.safeParse(req[seccion]);
      if (!resultado.success) {
        for (const issue of resultado.error.issues) {
          const rutaCampo = issue.path.length > 0 ? issue.path.join('.') : seccion;
          detalles.push({
            campo: rutaCampo,
            mensaje: issue.message,
          });
        }
      } else {
        validado[seccion] = resultado.data;
      }
    }

    if (detalles.length > 0) {
      next(new ValidationError('Los datos enviados contienen errores', detalles));
      return;
    }

    req.validado = validado;
    next();
  };
}
