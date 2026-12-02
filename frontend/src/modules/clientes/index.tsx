import {
  AlertCircle,
  ArrowUpDown,
  LayoutGrid,
  List,
  Plus,
  RefreshCw,
  Search,
  SearchX,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Pagination } from '../../components/ui/Pagination.tsx';
import type { Cliente, ClientePayload, OrdenClientes } from './clientes.types.ts';
import { ClienteCards, ClienteCardsSkeleton } from './components/ClienteCards.tsx';
import { ClienteFormModal } from './components/ClienteFormModal.tsx';
import { ClienteTable, ClienteTableSkeleton } from './components/ClienteTable.tsx';
import { ConfirmDeleteDialog } from './components/ConfirmDeleteDialog.tsx';
import { useClientes } from './hooks/useClientes.ts';

export function ClientesPage() {
  const {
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
  } = useClientes();

  const [modalAbierto, setModalAbierto] = useState(false);
  const [clienteEditar, setClienteEditar] = useState<Cliente | null>(null);
  const [clienteEliminar, setClienteEliminar] = useState<Cliente | null>(null);

  function abrirCrear() {
    setClienteEditar(null);
    setModalAbierto(true);
  }

  function abrirEditar(cliente: Cliente) {
    setClienteEditar(cliente);
    setModalAbierto(true);
  }

  function cerrarModal() {
    setModalAbierto(false);
    setClienteEditar(null);
  }

  async function manejarGuardar(payload: ClientePayload, idEditar?: number) {
    const nombreAnterior = clienteEditar?.nombre_completo;
    const resultado = await guardarCliente(payload, idEditar);
    cerrarModal();

    if (idEditar !== undefined) {
      if (nombreAnterior && nombreAnterior !== resultado.nombre_completo) {
        toast.success('Cliente actualizado', {
          description: `Nombre actualizado de "${nombreAnterior}" a "${resultado.nombre_completo}".`,
        });
      } else {
        toast.success('Cambios guardados', {
          description: `Se actualizaron los datos de ${resultado.nombre_completo}.`,
        });
      }
      return;
    }

    toast.success('Cliente registrado', {
      description: `${resultado.nombre_completo} (${resultado.empresa}) se agregó al directorio.`,
    });
  }

  async function manejarConfirmarEliminar() {
    if (!clienteEliminar) return;
    const nombre = clienteEliminar.nombre_completo;
    try {
      await borrarCliente(clienteEliminar.id);
      setClienteEliminar(null);
      toast.success('Cliente eliminado', {
        description: `${nombre} fue removido del directorio.`,
      });
    } catch (err) {
      setClienteEliminar(null);
      toast.error('No se pudo eliminar', {
        description:
          err instanceof Error
            ? err.message
            : 'No se pudo eliminar el cliente seleccionado.',
      });
    }
  }

  const hayBusquedaActiva = busquedaDebounced.length > 0;
  const claveVista = `${vista}-${pagina}-${limite}-${orden}-${busquedaDebounced}`;

  return (
    <div className="min-h-screen bg-[#f6f7f9]">
      {/* Barra superior sticky */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-3.5 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
              <Users className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Gestor de Clientes
              </h1>
              <div className="tabular mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-600">
                <span>
                  <strong className="font-semibold text-slate-900">
                    {meta.total_general}
                  </strong>{' '}
                  {meta.total_general === 1 ? 'cliente' : 'clientes'}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  •
                </span>
                <span>
                  <strong className="font-semibold text-slate-900">{meta.empresas}</strong>{' '}
                  {meta.empresas === 1 ? 'empresa' : 'empresas'}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  •
                </span>
                <span>
                  <strong className="font-semibold text-slate-900">
                    {meta.con_telefono}
                  </strong>{' '}
                  con teléfono
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={abrirCrear}
            className="btn-press inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Nuevo cliente</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <section
          aria-label="Directorio de clientes"
          className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)]"
        >
          {/* Barra de filtros y selector de vista */}
          <div className="flex flex-col gap-3 border-b border-slate-200/80 px-4 py-3.5 lg:flex-row lg:items-center lg:justify-between lg:px-5">
            <div className="relative w-full lg:max-w-sm">
              <label htmlFor="buscador-clientes" className="sr-only">
                Buscar clientes por nombre, correo o empresa
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="buscador-clientes"
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre, correo o empresa..."
                className="block w-full rounded-xl border border-slate-300 bg-slate-50/50 py-2 pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
              {busqueda.length > 0 && (
                <button
                  type="button"
                  onClick={limpiarBusqueda}
                  aria-label="Limpiar búsqueda"
                  className="btn-press absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
              {/* Selector segmentado Lista (10) / Tarjetas (12) */}
              <div
                role="group"
                aria-label="Formato de visualización"
                className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => cambiarVista('lista')}
                  aria-pressed={vista === 'lista'}
                  className={`btn-press inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    vista === 'lista'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lista</span>
                </button>
                <button
                  type="button"
                  onClick={() => cambiarVista('tarjetas')}
                  aria-pressed={vista === 'tarjetas'}
                  className={`btn-press inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    vista === 'tarjetas'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tarjetas</span>
                </button>
              </div>

              <div className="relative flex items-center">
                <label htmlFor="orden-clientes" className="sr-only">
                  Ordenar clientes
                </label>
                <ArrowUpDown
                  className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400"
                  aria-hidden="true"
                />
                <select
                  id="orden-clientes"
                  value={orden}
                  onChange={(e) => cambiarOrden(e.target.value as OrdenClientes)}
                  className="rounded-xl border border-slate-300 bg-white py-2 pr-8 pl-8 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
                >
                  <option value="recientes">Más recientes</option>
                  <option value="nombre_asc">Nombre (A–Z)</option>
                  <option value="empresa_asc">Empresa (A–Z)</option>
                </select>
              </div>

              <button
                type="button"
                onClick={recargar}
                disabled={actualizando}
                aria-label="Actualizar listado"
                className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 text-slate-500 ${
                    actualizando ? 'animate-spin' : ''
                  }`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Actualizar</span>
              </button>
            </div>
          </div>

          {/* Contenido del directorio */}
          {cargandoInicial ? (
            vista === 'tarjetas' ? (
              <ClienteCardsSkeleton cantidad={limite} />
            ) : (
              <ClienteTableSkeleton filas={limite} />
            )
          ) : errorCarga ? (
            <div role="alert" className="px-6 py-12 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600 ring-1 ring-red-200/80">
                <AlertCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-900">{errorCarga}</p>
              <button
                type="button"
                onClick={recargar}
                className="btn-press mt-4 inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
              >
                Reintentar
              </button>
            </div>
          ) : clientes.length === 0 ? (
            hayBusquedaActiva ? (
              <div className="px-6 py-14 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <SearchX className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-3 text-base font-semibold text-slate-900">
                  Sin coincidencias
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  No encontramos clientes que coincidan con{' '}
                  <span className="font-semibold text-slate-800">
                    "{busquedaDebounced}"
                  </span>
                  .
                </p>
                <button
                  type="button"
                  onClick={limpiarBusqueda}
                  className="btn-press mt-4 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Limpiar búsqueda
                </button>
              </div>
            ) : (
              <div className="px-6 py-14 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 ring-1 ring-blue-200/80">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-3 text-base font-semibold text-slate-900">
                  Tu directorio aún está vacío
                </h2>
                <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600">
                  Registra el primer cliente con su nombre, correo y empresa para comenzar
                  a administrarlo aquí.
                </p>
                <button
                  type="button"
                  onClick={abrirCrear}
                  className="btn-press mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Nuevo cliente</span>
                </button>
              </div>
            )
          ) : vista === 'tarjetas' ? (
            <ClienteCards
              clientes={clientes}
              eliminandoId={eliminandoId}
              actualizando={actualizando}
              claveVista={claveVista}
              onEditar={abrirEditar}
              onSolicitarEliminar={setClienteEliminar}
            />
          ) : (
            <ClienteTable
              clientes={clientes}
              eliminandoId={eliminandoId}
              actualizando={actualizando}
              claveVista={claveVista}
              onEditar={abrirEditar}
              onSolicitarEliminar={setClienteEliminar}
            />
          )}

          {/* Paginación integrada */}
          {!cargandoInicial && !errorCarga && (
            <Pagination
              pagina={meta.pagina}
              totalPaginas={meta.total_paginas}
              total={meta.total}
              limite={meta.limite}
              cargando={actualizando}
              etiquetaItems="clientes"
              opcionesLimite={vista === 'tarjetas' ? [12, 24, 36] : [10, 20, 30]}
              onCambiarPagina={setPagina}
              onCambiarLimite={cambiarLimite}
            />
          )}
        </section>
      </main>

      <ClienteFormModal
        abierto={modalAbierto}
        clienteEditar={clienteEditar}
        guardando={guardando}
        onCerrar={cerrarModal}
        onGuardar={manejarGuardar}
      />

      <ConfirmDeleteDialog
        cliente={clienteEliminar}
        eliminando={clienteEliminar !== null && eliminandoId === clienteEliminar.id}
        onCancelar={() => setClienteEliminar(null)}
        onConfirmar={manejarConfirmarEliminar}
      />
    </div>
  );
}
