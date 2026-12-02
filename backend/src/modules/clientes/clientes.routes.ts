import { Router } from 'express';
import { validar } from '../../shared/middlewares/validate.middleware.js';
import type { crearClientesController } from './clientes.controller.js';
import {
  clientePayloadSchema,
  idParamSchema,
  listarClientesQuerySchema,
} from './clientes.schema.js';

type ClientesController = ReturnType<typeof crearClientesController>;

export function crearClientesRouter(controller: ClientesController): Router {
  const router = Router();

  router.get('/', validar({ query: listarClientesQuerySchema }), controller.listar);
  router.get('/:id', validar({ params: idParamSchema }), controller.obtenerPorId);
  router.post('/', validar({ body: clientePayloadSchema }), controller.crear);
  router.put(
    '/:id',
    validar({ params: idParamSchema, body: clientePayloadSchema }),
    controller.actualizar,
  );
  router.delete('/:id', validar({ params: idParamSchema }), controller.eliminar);

  return router;
}
