import type { Request, Response } from 'express';
import type {
  ClientePayloadValidado,
  IdParamValidado,
  ListarClientesQueryValidado,
} from './clientes.schema.js';
import type { ClientesService } from './clientes.service.js';

export function crearClientesController(service: ClientesService) {
  return {
    async listar(req: Request, res: Response): Promise<void> {
      const query = (req.validado?.query as ListarClientesQueryValidado | undefined) ?? {};
      const resultado = await service.listar({
        busqueda: query.q,
        pagina: query.page,
        limite: query.limit,
        orden: query.orden,
      });
      res.status(200).json({
        ok: true,
        mensaje: 'Clientes obtenidos correctamente',
        data: resultado.items,
        meta: resultado.meta,
      });
    },

    async obtenerPorId(req: Request, res: Response): Promise<void> {
      const { id } = req.validado!.params as IdParamValidado;
      const cliente = await service.obtenerPorId(id);
      res.status(200).json({
        ok: true,
        mensaje: 'Cliente obtenido correctamente',
        data: cliente,
      });
    },

    async crear(req: Request, res: Response): Promise<void> {
      const payload = req.validado!.body as ClientePayloadValidado;
      const cliente = await service.crear(payload);
      res.status(201).json({
        ok: true,
        mensaje: 'Cliente creado correctamente',
        data: cliente,
      });
    },

    async actualizar(req: Request, res: Response): Promise<void> {
      const { id } = req.validado!.params as IdParamValidado;
      const payload = req.validado!.body as ClientePayloadValidado;
      const cliente = await service.actualizar(id, payload);
      res.status(200).json({
        ok: true,
        mensaje: 'Cliente actualizado correctamente',
        data: cliente,
      });
    },

    async eliminar(req: Request, res: Response): Promise<void> {
      const { id } = req.validado!.params as IdParamValidado;
      await service.eliminar(id);
      res.status(200).json({
        ok: true,
        mensaje: 'Cliente eliminado correctamente',
        data: { id },
      });
    },
  };
}
