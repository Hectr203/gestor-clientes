export interface ErrorDetalle {
  campo: string;
  mensaje: string;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly detalles?: ErrorDetalle[];

  constructor(
    statusCode: number,
    code: string,
    message: string,
    detalles?: ErrorDetalle[],
  ) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
    this.detalles = detalles;
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Datos de entrada inválidos', detalles?: ErrorDetalle[]) {
    super(400, 'VALIDACION_ERROR', message, detalles);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Recurso no encontrado') {
    super(404, 'RECURSO_NO_ENCONTRADO', message);
  }
}

export class ConflictError extends AppError {
  constructor(
    message = 'Conflicto con un recurso existente',
    detalles?: ErrorDetalle[],
  ) {
    super(409, 'CONFLICTO_EMAIL', message, detalles);
  }
}
