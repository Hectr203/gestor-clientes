import { randomUUID } from 'node:crypto';
import type { PrismaClient } from '@prisma/client';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { prisma as defaultPrisma } from './config/prisma.js';
import { crearModuloClientes } from './modules/clientes/index.js';
import { NotFoundError } from './shared/errors/app-error.js';
import { errorHandler } from './shared/middlewares/error-handler.middleware.js';

export function crearApp(opciones?: { prismaClient?: PrismaClient }): Express {
  const app = express();
  const prismaClient = opciones?.prismaClient ?? defaultPrisma;

  app.use((req, res, next) => {
    const requestId = req.header('x-request-id') || randomUUID();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    next();
  });

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      ok: true,
      mensaje: 'Servicio operativo',
      data: { estado: 'ok' },
    });
  });

  app.use('/api/clientes', crearModuloClientes(prismaClient));

  app.use((_req, _res, next) => {
    next(new NotFoundError('Ruta no encontrada'));
  });

  app.use(errorHandler);

  return app;
}
