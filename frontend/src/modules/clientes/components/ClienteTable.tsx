import { Building2, Mail, Pencil, Phone, Trash2 } from 'lucide-react';
import type { Cliente } from '../clientes.types.ts';
import { obtenerIniciales, obtenerTonoAvatar } from './clienteAvatar.ts';

interface ClienteTableProps {
  clientes: Cliente[];
  eliminandoId: number | null;
  actualizando?: boolean;
  claveVista?: string;
  onEditar: (cliente: Cliente) => void;
  onSolicitarEliminar: (cliente: Cliente) => void;
}

export function ClienteTableSkeleton({ filas = 10 }: { filas?: number }) {
  return (
    <>
      <div className="hidden md:block">
        <table className="min-w-full divide-y divide-slate-200/80 text-left text-sm">
          <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-5 py-3.5">
                Cliente
              </th>
              <th scope="col" className="px-5 py-3.5">
                Correo electrónico
              </th>
              <th scope="col" className="px-5 py-3.5">
                Teléfono
              </th>
              <th scope="col" className="px-5 py-3.5">
                Empresa
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {Array.from({ length: filas }, (_, idx) => (
              <tr key={idx} className="skeleton-pulse">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 shrink-0 rounded-full bg-slate-200/80" />
                    <div className="h-4 w-36 rounded-md bg-slate-200/80" />
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <div className="h-4 w-48 rounded-md bg-slate-100" />
                </td>
                <td className="px-5 py-3.5">
                  <div className="h-4 w-28 rounded-md bg-slate-100" />
                </td>
                <td className="px-5 py-3.5">
                  <div className="h-6 w-28 rounded-full bg-slate-100" />
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="inline-flex gap-2">
                    <div className="h-7 w-16 rounded-lg bg-slate-100" />
                    <div className="h-7 w-20 rounded-lg bg-slate-100" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-slate-100 md:hidden">
        {Array.from({ length: Math.min(filas, 5) }, (_, idx) => (
          <div key={idx} className="skeleton-pulse space-y-3 p-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-slate-200/80" />
              <div className="space-y-1.5">
                <div className="h-4 w-36 rounded bg-slate-200/80" />
                <div className="h-3 w-24 rounded bg-slate-100" />
              </div>
            </div>
            <div className="h-3.5 w-48 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </>
  );
}

export function ClienteTable({
  clientes,
  eliminandoId,
  actualizando = false,
  claveVista,
  onEditar,
  onSolicitarEliminar,
}: ClienteTableProps) {
  return (
    <div
      key={claveVista}
      className={`surface-fade transition-opacity duration-150 ${
        actualizando ? 'opacity-65' : 'opacity-100'
      }`}
    >
      {/* Vista de tabla para escritorio */}
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-200/80 text-left text-sm">
          <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-5 py-3.5">
                Cliente
              </th>
              <th scope="col" className="px-5 py-3.5">
                Correo electrónico
              </th>
              <th scope="col" className="px-5 py-3.5">
                Teléfono
              </th>
              <th scope="col" className="px-5 py-3.5">
                Empresa
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {clientes.map((cliente) => {
              const estaEliminando = eliminandoId === cliente.id;
              return (
                <tr key={cliente.id} className="row-interactive">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-1 ring-inset ${obtenerTonoAvatar(
                          cliente.id,
                        )}`}
                      >
                        {obtenerIniciales(cliente.nombre_completo)}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {cliente.nombre_completo}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-3.5">
                    <a
                      href={`mailto:${cliente.email}`}
                      className="inline-flex items-center gap-1.5 text-slate-600 underline-offset-4 hover:text-blue-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    >
                      <Mail
                        className="h-3.5 w-3.5 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <span>{cliente.email}</span>
                    </a>
                  </td>

                  <td className="px-5 py-3.5">
                    {cliente.telefono ? (
                      <span className="tabular inline-flex items-center gap-1.5 text-slate-700">
                        <Phone
                          className="h-3.5 w-3.5 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                        <span>{cliente.telefono}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                        Sin teléfono
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                      <Building2
                        className="h-3 w-3 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <span>{cliente.empresa}</span>
                    </span>
                  </td>

                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditar(cliente)}
                        disabled={estaEliminando}
                        aria-label={`Editar a ${cliente.nombre_completo}`}
                        className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50"
                      >
                        <Pencil className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        <span>Editar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSolicitarEliminar(cliente)}
                        disabled={estaEliminando}
                        aria-label={`Eliminar a ${cliente.nombre_completo}`}
                        className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-red-200/80 bg-red-50/70 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:border-red-300 hover:bg-red-100/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Vista en tarjetas compactas para móvil */}
      <div className="divide-y divide-slate-100 md:hidden">
        {clientes.map((cliente) => {
          const estaEliminando = eliminandoId === cliente.id;
          return (
            <article key={cliente.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-1 ring-inset ${obtenerTonoAvatar(
                      cliente.id,
                    )}`}
                  >
                    {obtenerIniciales(cliente.nombre_completo)}
                  </span>
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {cliente.nombre_completo}
                    </h3>
                    <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                      <Building2 className="h-3 w-3 text-slate-400" aria-hidden="true" />
                      {cliente.empresa}
                    </span>
                  </div>
                </div>
              </div>

              <dl className="mt-3 space-y-1.5 text-sm">
                <div className="flex items-center gap-2 text-slate-700">
                  <dt className="sr-only">Correo electrónico</dt>
                  <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <dd className="truncate">{cliente.email}</dd>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <dt className="sr-only">Teléfono</dt>
                  <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <dd className="tabular">
                    {cliente.telefono ?? (
                      <span className="text-xs text-slate-400">Sin teléfono</span>
                    )}
                  </dd>
                </div>
              </dl>

              <div className="mt-3.5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onEditar(cliente)}
                  disabled={estaEliminando}
                  className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Pencil className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  <span>Editar</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSolicitarEliminar(cliente)}
                  disabled={estaEliminando}
                  className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Eliminar</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
