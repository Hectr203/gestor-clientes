import { Building2, Mail, Pencil, Phone, Trash2 } from 'lucide-react';
import type { Cliente } from '../clientes.types.ts';
import { obtenerIniciales, obtenerTonoAvatar } from './clienteAvatar.ts';

interface ClienteCardsProps {
  clientes: Cliente[];
  eliminandoId: number | null;
  actualizando?: boolean;
  claveVista?: string;
  onEditar: (cliente: Cliente) => void;
  onSolicitarEliminar: (cliente: Cliente) => void;
}

export function ClienteCardsSkeleton({ cantidad = 12 }: { cantidad?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: cantidad }, (_, idx) => (
        <div
          key={idx}
          className="skeleton-pulse flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 shrink-0 rounded-full bg-slate-200/80" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="h-4 w-3/4 rounded bg-slate-200/80" />
                <div className="h-5 w-1/2 rounded-full bg-slate-100" />
              </div>
            </div>
            <div className="space-y-2 pt-1">
              <div className="h-3.5 w-full rounded bg-slate-100" />
              <div className="h-3.5 w-2/3 rounded bg-slate-100" />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
            <div className="h-7 w-16 rounded-lg bg-slate-100" />
            <div className="h-7 w-20 rounded-lg bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ClienteCards({
  clientes,
  eliminandoId,
  actualizando = false,
  claveVista,
  onEditar,
  onSolicitarEliminar,
}: ClienteCardsProps) {
  return (
    <div
      key={claveVista}
      className={`surface-fade grid grid-cols-1 gap-4 p-4 transition-opacity duration-150 sm:grid-cols-2 sm:p-5 lg:grid-cols-3 xl:grid-cols-4 ${
        actualizando ? 'opacity-65' : 'opacity-100'
      }`}
    >
      {clientes.map((cliente) => {
        const estaEliminando = eliminandoId === cliente.id;
        return (
          <article
            key={cliente.id}
            className="card-interactive flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
          >
            <div>
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-1 ring-inset ${obtenerTonoAvatar(
                    cliente.id,
                  )}`}
                >
                  {obtenerIniciales(cliente.nombre_completo)}
                </span>
                <div className="min-w-0 flex-1">
                  <h3
                    title={cliente.nombre_completo}
                    className="line-clamp-1 text-sm font-semibold text-slate-900"
                  >
                    {cliente.nombre_completo}
                  </h3>
                  <span className="mt-1 inline-flex max-w-full items-center gap-1 rounded-full border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                    <Building2
                      className="h-3 w-3 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    <span className="truncate">{cliente.empresa}</span>
                  </span>
                </div>
              </div>

              <dl className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <dt className="sr-only">Correo electrónico</dt>
                  <Mail
                    className="h-3.5 w-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <dd className="min-w-0 flex-1 truncate">
                    <a
                      href={`mailto:${cliente.email}`}
                      title={cliente.email}
                      className="hover:text-blue-600 hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    >
                      {cliente.email}
                    </a>
                  </dd>
                </div>

                <div className="flex items-center gap-2 text-slate-600">
                  <dt className="sr-only">Teléfono</dt>
                  <Phone
                    className="h-3.5 w-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <dd className="tabular">
                    {cliente.telefono ?? (
                      <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500">
                        Sin teléfono
                      </span>
                    )}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-4 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-3">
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
          </article>
        );
      })}
    </div>
  );
}
