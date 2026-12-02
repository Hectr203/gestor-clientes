import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  pagina: number;
  totalPaginas: number;
  total: number;
  limite: number;
  cargando?: boolean;
  etiquetaItems?: string;
  opcionesLimite?: number[];
  onCambiarPagina: (pagina: number) => void;
  onCambiarLimite: (limite: number) => void;
}

function calcularPaginasVisibles(
  paginaActual: number,
  totalPaginas: number,
): Array<number | 'ellipsis'> {
  if (totalPaginas <= 7) {
    return Array.from({ length: totalPaginas }, (_, idx) => idx + 1);
  }

  const paginas: Array<number | 'ellipsis'> = [1];
  const inicio = Math.max(2, paginaActual - 1);
  const fin = Math.min(totalPaginas - 1, paginaActual + 1);

  if (inicio > 2) {
    paginas.push('ellipsis');
  }

  for (let p = inicio; p <= fin; p++) {
    paginas.push(p);
  }

  if (fin < totalPaginas - 1) {
    paginas.push('ellipsis');
  }

  paginas.push(totalPaginas);
  return paginas;
}

export function Pagination({
  pagina,
  totalPaginas,
  total,
  limite,
  cargando = false,
  etiquetaItems = 'registros',
  opcionesLimite = [8, 12, 20],
  onCambiarPagina,
  onCambiarLimite,
}: PaginationProps) {
  if (total === 0) {
    return null;
  }

  const desde = (pagina - 1) * limite + 1;
  const hasta = Math.min(pagina * limite, total);
  const paginas = calcularPaginasVisibles(pagina, totalPaginas);

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200/80 bg-slate-50/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
        <p className="tabular">
          Mostrando <span className="font-semibold text-slate-900">{desde}</span>–
          <span className="font-semibold text-slate-900">{hasta}</span> de{' '}
          <span className="font-semibold text-slate-900">{total}</span> {etiquetaItems}
        </p>

        <div className="flex items-center gap-1.5">
          <label htmlFor="selector-limite" className="text-slate-500">
            Por página
          </label>
          <select
            id="selector-limite"
            value={limite}
            disabled={cargando}
            onChange={(e) => onCambiarLimite(Number(e.target.value))}
            className="tabular rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800 shadow-2xs focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:opacity-50"
          >
            {opcionesLimite.map((opcion) => (
              <option key={opcion} value={opcion}>
                {opcion}
              </option>
            ))}
          </select>
        </div>
      </div>

      <nav
        aria-label="Paginación"
        className="flex flex-wrap items-center justify-between gap-1.5 sm:justify-end"
      >
        <button
          type="button"
          onClick={() => onCambiarPagina(pagina - 1)}
          disabled={cargando || pagina <= 1}
          aria-label="Página anterior"
          className="btn-press inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Anterior</span>
        </button>

        <div className="flex items-center gap-1">
          {paginas.map((item, idx) =>
            item === 'ellipsis' ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-1.5 text-xs text-slate-400 select-none"
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onCambiarPagina(item)}
                disabled={cargando || item === pagina}
                aria-label={`Ir a página ${item}`}
                aria-current={item === pagina ? 'page' : undefined}
                className={`btn-press tabular min-w-8 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  item === pagina
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-50'
                }`}
              >
                {item}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          onClick={() => onCambiarPagina(pagina + 1)}
          disabled={cargando || pagina >= totalPaginas}
          aria-label="Página siguiente"
          className="btn-press inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>Siguiente</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
