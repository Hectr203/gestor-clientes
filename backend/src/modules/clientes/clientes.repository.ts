import { Prisma, type PrismaClient } from '@prisma/client';
import { ConflictError, NotFoundError } from '../../shared/errors/app-error.js';
import type {
  ActualizarClienteInput,
  ClienteDTO,
  ClienteRepositorioPort,
  CrearClienteInput,
  ListarClientesFiltro,
  OrdenClientes,
  ResultadoListadoClientes,
} from './clientes.types.js';

const SELECT_CLIENTE = {
  id: true,
  nombre_completo: true,
  email: true,
  telefono: true,
  empresa: true,
  creado_en: true,
  actualizado_en: true,
} as const;

type ClienteSeleccionado = {
  id: number;
  nombre_completo: string;
  email: string;
  telefono: string | null;
  empresa: string;
  creado_en: Date;
  actualizado_en: Date;
};

function mapearClienteDTO(registro: ClienteSeleccionado): ClienteDTO {
  return {
    id: registro.id,
    nombre_completo: registro.nombre_completo,
    email: registro.email,
    telefono: registro.telefono,
    empresa: registro.empresa,
    creado_en: registro.creado_en.toISOString(),
    actualizado_en: registro.actualizado_en.toISOString(),
  };
}

function obtenerOrderBy(
  orden?: OrdenClientes,
): Prisma.ClienteOrderByWithRelationInput[] {
  if (orden === 'nombre_asc') {
    return [{ nombre_completo: 'asc' }, { id: 'asc' }];
  }
  if (orden === 'empresa_asc') {
    return [{ empresa: 'asc' }, { nombre_completo: 'asc' }];
  }
  return [{ creado_en: 'desc' }, { id: 'desc' }];
}

function traducirErrorPrisma(err: unknown): never {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      throw new ConflictError(
        'Ya existe un cliente registrado con ese correo electrónico',
        [{ campo: 'email', mensaje: 'Este correo electrónico ya está registrado' }],
      );
    }

    if (err.code === 'P2025') {
      throw new NotFoundError('Cliente no encontrado');
    }
  }

  throw err;
}

export function crearClientesRepository(prisma: PrismaClient): ClienteRepositorioPort {
  return {
    async listar(filtro: ListarClientesFiltro = {}): Promise<ResultadoListadoClientes> {
      const termino = filtro.busqueda?.trim();
      const where: Prisma.ClienteWhereInput | undefined = termino
        ? {
            OR: [
              { nombre_completo: { contains: termino } },
              { email: { contains: termino } },
              { empresa: { contains: termino } },
            ],
          }
        : undefined;

      const orderBy = obtenerOrderBy(filtro.orden);
      const paginado = filtro.pagina !== undefined || filtro.limite !== undefined;
      const pagina = filtro.pagina ?? 1;
      const limite = filtro.limite ?? 8;
      const skip = paginado ? (pagina - 1) * limite : undefined;
      const take = paginado ? limite : undefined;

      const [registros, total, totalGeneral, conTelefono, empresasDistintas] =
        await Promise.all([
          prisma.cliente.findMany({
            where,
            select: SELECT_CLIENTE,
            orderBy,
            ...(paginado ? { skip, take } : {}),
          }),
          prisma.cliente.count({ where }),
          prisma.cliente.count(),
          prisma.cliente.count({ where: { telefono: { not: null } } }),
          prisma.cliente.findMany({
            distinct: ['empresa'],
            select: { empresa: true },
          }),
        ]);

      return {
        items: registros.map(mapearClienteDTO),
        meta: {
          total,
          pagina: paginado ? pagina : 1,
          limite: paginado ? limite : Math.max(total, 1),
          total_paginas: paginado ? Math.max(1, Math.ceil(total / limite)) : 1,
          total_general: totalGeneral,
          con_telefono: conTelefono,
          empresas: empresasDistintas.length,
        },
      };
    },

    async buscarPorId(id: number): Promise<ClienteDTO | null> {
      const registro = await prisma.cliente.findUnique({
        where: { id },
        select: SELECT_CLIENTE,
      });

      return registro ? mapearClienteDTO(registro) : null;
    },

    async crear(data: CrearClienteInput): Promise<ClienteDTO> {
      try {
        const registro = await prisma.cliente.create({
          data: {
            nombre_completo: data.nombre_completo,
            email: data.email,
            telefono: data.telefono,
            empresa: data.empresa,
          },
          select: SELECT_CLIENTE,
        });
        return mapearClienteDTO(registro);
      } catch (err) {
        return traducirErrorPrisma(err);
      }
    },

    async actualizar(id: number, data: ActualizarClienteInput): Promise<ClienteDTO> {
      try {
        const registro = await prisma.cliente.update({
          where: { id },
          data: {
            nombre_completo: data.nombre_completo,
            email: data.email,
            telefono: data.telefono,
            empresa: data.empresa,
          },
          select: SELECT_CLIENTE,
        });
        return mapearClienteDTO(registro);
      } catch (err) {
        return traducirErrorPrisma(err);
      }
    },

    async eliminar(id: number): Promise<boolean> {
      try {
        await prisma.cliente.delete({ where: { id } });
        return true;
      } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
          return false;
        }
        throw err;
      }
    },
  };
}
