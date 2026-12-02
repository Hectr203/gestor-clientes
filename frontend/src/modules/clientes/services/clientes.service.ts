import { solicitarApi, solicitarApiCompleta } from '../../../services/clienteApi.ts';
import type {
  Cliente,
  ClientePayload,
  ClientesMeta,
  ListadoClientesResponse,
  ListarClientesParams,
} from '../clientes.types.ts';

const META_DEFECTO: ClientesMeta = {
  total: 0,
  pagina: 1,
  limite: 8,
  total_paginas: 1,
  total_general: 0,
  con_telefono: 0,
  empresas: 0,
};

export async function listarClientes(
  params: ListarClientesParams = {},
  signal?: AbortSignal,
): Promise<ListadoClientesResponse> {
  const query = new URLSearchParams();
  if (params.q && params.q.trim().length > 0) {
    query.set('q', params.q.trim());
  }
  if (params.page !== undefined) {
    query.set('page', String(params.page));
  }
  if (params.limit !== undefined) {
    query.set('limit', String(params.limit));
  }
  if (params.orden) {
    query.set('orden', params.orden);
  }

  const sufijo = query.toString();
  const ruta = sufijo ? `/api/clientes?${sufijo}` : '/api/clientes';
  const respuesta = await solicitarApiCompleta<Cliente[], ClientesMeta>(ruta, {
    signal,
  });

  return {
    items: respuesta.data,
    meta: respuesta.meta ?? {
      ...META_DEFECTO,
      total: respuesta.data.length,
      total_general: respuesta.data.length,
    },
  };
}

export function crearCliente(payload: ClientePayload): Promise<Cliente> {
  return solicitarApi<Cliente>('/api/clientes', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function actualizarCliente(id: number, payload: ClientePayload): Promise<Cliente> {
  return solicitarApi<Cliente>(`/api/clientes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function eliminarCliente(id: number): Promise<{ id: number }> {
  return solicitarApi<{ id: number }>(`/api/clientes/${id}`, {
    method: 'DELETE',
  });
}
