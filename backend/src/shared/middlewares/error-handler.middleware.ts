import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app-error.js';

function esJsonMalformado(err: unknown): boolean {
  return (
    err instanceof SyntaxError &&
    'status' in err &&
    (err as { status?: number }).status === 400 &&
    'body' in err
  );
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      ok: false,
      mensaje: err.message,
      error: err.code,
      ...(err.detalles && err.detalles.length > 0 ? { detalles: err.detalles } : {}),
    });
    return;
  }

  if (esJsonMalformado(err)) {
    res.status(400).json({
      ok: false,
      mensaje: 'El cuerpo JSON enviado no es válido',
      error: 'JSON_INVALIDO',
    });
    return;
  }

  console.error('[Error no controlado]', {
    requestId: req.requestId ?? 'sin-id',
    metodo: req.method,
    ruta: req.originalUrl,
    error: err instanceof Error ? err.message : String(err),
  });
  res.status(500).json({
    ok: false,
    mensaje: 'Error interno del servidor',
    error: 'ERROR_INTERNO',
  });
}
