import type { PrismaClient } from '@prisma/client';
import type { Router } from 'express';
import { crearClientesController } from './clientes.controller.js';
import { crearClientesRepository } from './clientes.repository.js';
import { crearClientesRouter } from './clientes.routes.js';
import { crearClientesService } from './clientes.service.js';

export function crearModuloClientes(prismaClient: PrismaClient): Router {
  const repositorio = crearClientesRepository(prismaClient);
  const service = crearClientesService(repositorio);
  const controller = crearClientesController(service);
  return crearClientesRouter(controller);
}
