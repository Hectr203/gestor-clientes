import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  Cliente,
  ClientePayload,
  ClientesMeta,
  OrdenClientes,
} from '../clientes.types.ts';
import {
  actualizarCliente,
  crearCliente,
  eliminarCliente,
  listarClientes,
} from '../services/clientes.service.ts';

export type VistaClientes = 'lista' | 'tarjetas';

const META_INICIAL: ClientesMeta = {
  total: 0,
  pagina: 1,
  limite: 10,
  total_paginas: 1,
  total_general: 0,
  con_telefono: 0,
  empresas: 0,
};

export function useClientes() {
  // ponytail: estado local suficiente para este módulo único de gestión de clientes;
  // migrar a un estado compartido solo si otras rutas independientes necesitan leerlo.
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [meta, setMeta] = useState<ClientesMeta>(META_INICIAL);
  const [vista, setVista] = useState<VistaClientes>('lista');
  const [pagina, setPagina] = useState(1);
  const [limite, setLimite] = useState(10);
  const [busqueda, setBusqueda] = useState('');
  const [busquedaDebounced, setBusquedaDebounced] = useState('');
  const [orden, setOrden] = useState<OrdenClientes>('recientes');
  const [cargandoInicial, setCargandoInicial] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);
  const [versionRecarga, setVersionRecarga] = useState(0);

  const yaCargoAlgunaVezRef = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setBusquedaDebounced((prev) => {
        const siguiente = busqueda.trim();
        if (prev !== siguiente) {
          setPagina(1);
        }
        return siguiente;
      });
    }, 250);

    return () => window.clearTimeout(timer);
  }, [busqueda]);

  useEffect(() => {
    const controller = new AbortController();

    async function ejecutarCarga() {
      if (!yaCargoAlgunaVezRef.current) {
        setCargandoInicial(true);
      } else {
        setActualizando(true);
      }
      setErrorCarga(null);

      try {
        const resultado = await listarClientes(
          {
            q: busquedaDebounced || undefined,
            page: pagina,
            limit: limite,
            orden,
          },
          controller.signal,
        );

        setClientes(resultado.items);
        setMeta(resultado.meta);
        yaCargoAlgunaVezRef.current = true;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const mensaje =
          err instanceof Error
            ? err.message
            : 'Ocurrió un error al cargar los clientes.';
        setErrorCarga(mensaje);
      } finally {
        if (!controller.signal.aborted) {
          setCargandoInicial(false);
          setActualizando(false);
        }
      }
    }

    void ejecutarCarga();
    return () => controller.abort();
  }, [busquedaDebounced, pagina, limite, orden, versionRecarga]);

  const recargar = useCallback(() => {
    setVersionRecarga((v) => v + 1);
  }, []);

  const cambiarVista = useCallback(
    (nuevaVista: VistaClientes) => {
      if (nuevaVista === vista) return;
      setVista(nuevaVista);
      setLimite(nuevaVista === 'tarjetas' ? 12 : 10);
      setPagina(1);
    },
    [vista],
  );

  const cambiarLimite = useCallback((nuevoLimite: number) => {
    setLimite(nuevoLimite);
    setPagina(1);
  }, []);

  const cambiarOrden = useCallback((nuevoOrden: OrdenClientes) => {
    setOrden(nuevoOrden);
    setPagina(1);
  }, []);

  const limpiarBusqueda = useCallback(() => {
    setBusqueda('');
    setBusquedaDebounced('');
    setPagina(1);
  }, []);

  const guardarCliente = useCallback(
    async (payload: ClientePayload, idEditar?: number): Promise<Cliente> => {
      setGuardando(true);
      try {
        if (idEditar !== undefined) {
          const actualizado = await actualizarCliente(idEditar, payload);
          setVersionRecarga((v) => v + 1);
          return actualizado;
        }
        const creado = await crearCliente(payload);
        if (pagina !== 1) {
          setPagina(1);
        } else {
          setVersionRecarga((v) => v + 1);
        }
        return creado;
      } finally {
        setGuardando(false);
      }
    },
    [pagina],
  );

  const borrarCliente = useCallback(
    async (id: number): Promise<void> => {
      setEliminandoId(id);
      try {
        await eliminarCliente(id);
        if (clientes.length === 1 && pagina > 1) {
          setPagina(pagina - 1);
        } else {
          setVersionRecarga((v) => v + 1);
        }
      } finally {
        setEliminandoId(null);
      }
    },
    [clientes.length, pagina],
  );

  return {
    clientes,
    meta,
    vista,
    pagina,
    limite,
    busqueda,
    busquedaDebounced,
    orden,
    cargandoInicial,
    actualizando,
    errorCarga,
    guardando,
    eliminandoId,
    setPagina,
    setBusqueda,
    cambiarVista,
    cambiarLimite,
    cambiarOrden,
    limpiarBusqueda,
    recargar,
    guardarCliente,
    borrarCliente,
  };
}
