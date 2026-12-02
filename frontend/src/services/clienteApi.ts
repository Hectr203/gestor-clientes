export interface ApiErrorDetalle {
  campo: string;
  mensaje: string;
}

interface ApiRespuestaExito<T, M = undefined> {
  ok: true;
  mensaje: string;
  data: T;
  meta?: M;
}

interface ApiRespuestaError {
  ok: false;
  mensaje: string;
  error: string;
  detalles?: ApiErrorDetalle[];
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly detalles?: ApiErrorDetalle[];

  constructor(
    status: number,
    code: string,
    message: string,
    detalles?: ApiErrorDetalle[],
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.detalles = detalles;
  }
}

const BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export async function solicitarApiCompleta<T, M = undefined>(
  ruta: string,
  opciones: RequestInit = {},
): Promise<{ data: T; meta?: M; mensaje: string }> {
  const url = `${BASE_URL}${ruta}`;
  const headers = new Headers(opciones.headers);

  if (opciones.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let respuesta: Response;
  try {
    respuesta = await fetch(url, { ...opciones, headers });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new ApiError(
      0,
      'ERROR_CONEXION',
      'No se pudo conectar con el servidor. Verifica que el backend esté en ejecución.',
    );
  }

  let cuerpo: ApiRespuestaExito<T, M> | ApiRespuestaError | null = null;
  const texto = await respuesta.text();
  if (texto.trim().length > 0) {
    try {
      cuerpo = JSON.parse(texto) as ApiRespuestaExito<T, M> | ApiRespuestaError;
    } catch {
      cuerpo = null;
    }
  }

  if (!respuesta.ok || !cuerpo || !cuerpo.ok) {
    const errBody = cuerpo && !cuerpo.ok ? cuerpo : null;
    throw new ApiError(
      respuesta.status,
      errBody?.error ?? 'ERROR_HTTP',
      errBody?.mensaje ?? `Error del servidor (HTTP ${respuesta.status})`,
      errBody?.detalles,
    );
  }

  return {
    data: cuerpo.data,
    meta: cuerpo.meta,
    mensaje: cuerpo.mensaje,
  };
}

export async function solicitarApi<T>(
  ruta: string,
  opciones: RequestInit = {},
): Promise<T> {
  const { data } = await solicitarApiCompleta<T>(ruta, opciones);
  return data;
}
