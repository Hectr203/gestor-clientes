import { AlertTriangle } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import type { Cliente } from '../clientes.types.ts';

interface ConfirmDeleteDialogProps {
  cliente: Cliente | null;
  eliminando: boolean;
  onCancelar: () => void;
  onConfirmar: () => Promise<void>;
}

export function ConfirmDeleteDialog({
  cliente,
  eliminando,
  onCancelar,
  onConfirmar,
}: ConfirmDeleteDialogProps) {
  const tituloId = useId();
  const cancelarRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!cliente) return;

    const frame = requestAnimationFrame(() => {
      cancelarRef.current?.focus();
    });

    function manejarTeclado(e: KeyboardEvent) {
      if (e.key === 'Escape' && !eliminando) {
        onCancelar();
      }
    }

    window.addEventListener('keydown', manejarTeclado);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', manejarTeclado);
    };
  }, [cliente, eliminando, onCancelar]);

  if (!cliente) {
    return null;
  }

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      role="presentation"
      onClick={() => {
        if (!eliminando) onCancelar();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        className="modal-panel w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200/90"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600 ring-1 ring-red-200/80">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id={tituloId} className="text-base font-semibold text-slate-900">
              Confirmar eliminación
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              ¿Estás seguro de que deseas eliminar a{' '}
              <span className="font-semibold text-slate-900">
                {cliente.nombre_completo}
              </span>{' '}
              ({cliente.email})? Esta acción no se puede deshacer.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            ref={cancelarRef}
            type="button"
            onClick={onCancelar}
            disabled={eliminando}
            className="btn-press rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              void onConfirmar();
            }}
            disabled={eliminando}
            className="btn-press rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {eliminando ? 'Eliminando...' : 'Eliminar cliente'}
          </button>
        </div>
      </div>
    </div>
  );
}
