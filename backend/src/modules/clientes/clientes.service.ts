import { NotFoundError } from '../../shared/errors/app-error.js';
import type {
  ActualizarClienteInput,
  ClienteDTO,
  ClienteRepositorioPort,
  CrearClienteInput,
  ListarClientesFiltro,
  ResultadoListadoClientes,
} from './clientes.types.js';

export interface ClientesService {
  listar(filtro?: ListarClientesFiltro): Promise<ResultadoListadoClientes>;
  obtenerPorId(id: number): Promise<ClienteDTO>;
  crear(entrada: CrearClienteInput): Promise<ClienteDTO>;
  actualizar(id: number, entrada: ActualizarClienteInput): Promise<ClienteDTO>;
  eliminar(id: number): Promise<void>;
}

function normalizarEntrada(entrada: CrearClienteInput): CrearClienteInput {
  return {
    nombre_completo: entrada.nombre_completo.trim(),
    email: entrada.email.trim().toLowerCase(),
    telefono: entrada.telefono ? entrada.telefono.trim() : null,
    empresa: entrada.empresa.trim(),
  };
}

export function crearClientesService(
  repositorio: ClienteRepositorioPort,
): ClientesService {
  return {
    async listar(filtro?: ListarClientesFiltro): Promise<ResultadoListadoClientes> {
      return repositorio.listar(filtro);
    },

    async obtenerPorId(id: number): Promise<ClienteDTO> {
      const cliente = await repositorio.buscarPorId(id);
      if (!cliente) {
        throw new NotFoundError('Cliente no encontrado');
      }
      return cliente;
    },

    async crear(entrada: CrearClienteInput): Promise<ClienteDTO> {
      return repositorio.crear(normalizarEntrada(entrada));
    },

    async actualizar(id: number, entrada: ActualizarClienteInput): Promise<ClienteDTO> {
      return repositorio.actualizar(id, normalizarEntrada(entrada));
    },

    async eliminar(id: number): Promise<void> {
      const eliminado = await repositorio.eliminar(id);
      if (!eliminado) {
        throw new NotFoundError('Cliente no encontrado');
      }
    },
  };
}
