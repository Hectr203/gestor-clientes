export interface ClienteDTO {
  id: number;
  nombre_completo: string;
  email: string;
  telefono: string | null;
  empresa: string;
  creado_en: string;
  actualizado_en: string;
}

export interface CrearClienteInput {
  nombre_completo: string;
  email: string;
  telefono: string | null;
  empresa: string;
}

export type ActualizarClienteInput = CrearClienteInput;

export type OrdenClientes = 'recientes' | 'nombre_asc' | 'empresa_asc';

export interface ListarClientesFiltro {
  busqueda?: string;
  pagina?: number;
  limite?: number;
  orden?: OrdenClientes;
}

export interface ClientesMeta {
  total: number;
  pagina: number;
  limite: number;
  total_paginas: number;
  total_general: number;
  con_telefono: number;
  empresas: number;
}

export interface ResultadoListadoClientes {
  items: ClienteDTO[];
  meta: ClientesMeta;
}

export interface ClienteRepositorioPort {
  listar(filtro?: ListarClientesFiltro): Promise<ResultadoListadoClientes>;
  buscarPorId(id: number): Promise<ClienteDTO | null>;
  crear(data: CrearClienteInput): Promise<ClienteDTO>;
  actualizar(id: number, data: ActualizarClienteInput): Promise<ClienteDTO>;
  eliminar(id: number): Promise<boolean>;
}
