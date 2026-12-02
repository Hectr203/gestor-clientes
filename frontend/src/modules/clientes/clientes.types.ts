export interface Cliente {
  id: number;
  nombre_completo: string;
  email: string;
  telefono: string | null;
  empresa: string;
  creado_en: string;
  actualizado_en: string;
}

export interface ClienteFormValues {
  nombre_completo: string;
  email: string;
  telefono: string;
  empresa: string;
}

export interface ClientePayload {
  nombre_completo: string;
  email: string;
  telefono: string | null;
  empresa: string;
}

export type OrdenClientes = 'recientes' | 'nombre_asc' | 'empresa_asc';

export interface ClientesMeta {
  total: number;
  pagina: number;
  limite: number;
  total_paginas: number;
  total_general: number;
  con_telefono: number;
  empresas: number;
}

export interface ListarClientesParams {
  q?: string;
  page?: number;
  limit?: number;
  orden?: OrdenClientes;
}

export interface ListadoClientesResponse {
  items: Cliente[];
  meta: ClientesMeta;
}

export type ErroresFormulario = Partial<Record<keyof ClienteFormValues, string>>;
