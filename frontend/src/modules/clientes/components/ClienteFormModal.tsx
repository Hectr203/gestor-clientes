import { AlertCircle, Building2, Mail, Phone, User, X } from 'lucide-react';
import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ApiError } from '../../../services/clienteApi.ts';
import type {
  Cliente,
  ClienteFormValues,
  ClientePayload,
  ErroresFormulario,
} from '../clientes.types.ts';
import {
  normalizarPayloadCliente,
  sanitizarTelefonoInput,
  tieneErrores,
  validarFormularioCliente,
} from '../clientes.validation.ts';

interface ClienteFormModalProps {
  abierto: boolean;
  clienteEditar: Cliente | null;
  guardando: boolean;
  onCerrar: () => void;
  onGuardar: (payload: ClientePayload, idEditar?: number) => Promise<void>;
}

const VALORES_INICIALES: ClienteFormValues = {
  nombre_completo: '',
  email: '',
  telefono: '',
  empresa: '',
};

export function ClienteFormModal({
  abierto,
  clienteEditar,
  guardando,
  onCerrar,
  onGuardar,
}: ClienteFormModalProps) {
  const tituloId = useId();
  const nombreRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const telefonoRef = useRef<HTMLInputElement>(null);
  const empresaRef = useRef<HTMLInputElement>(null);

  const [valores, setValores] = useState<ClienteFormValues>(VALORES_INICIALES);
  const [errores, setErrores] = useState<ErroresFormulario>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);

  useEffect(() => {
    if (!abierto) return;

    if (clienteEditar) {
      setValores({
        nombre_completo: clienteEditar.nombre_completo,
        email: clienteEditar.email,
        telefono: sanitizarTelefonoInput(clienteEditar.telefono ?? ''),
        empresa: clienteEditar.empresa,
      });
    } else {
      setValores(VALORES_INICIALES);
    }
    setErrores({});
    setErrorGeneral(null);

    const frame = requestAnimationFrame(() => {
      nombreRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [abierto, clienteEditar]);

  useEffect(() => {
    if (!abierto) return;

    function manejarTeclado(e: KeyboardEvent) {
      if (e.key === 'Escape' && !guardando) {
        onCerrar();
      }
    }

    window.addEventListener('keydown', manejarTeclado);
    return () => window.removeEventListener('keydown', manejarTeclado);
  }, [abierto, guardando, onCerrar]);

  if (!abierto) {
    return null;
  }

  function actualizarCampo(campo: keyof ClienteFormValues, valor: string) {
    const valorFinal = campo === 'telefono' ? sanitizarTelefonoInput(valor) : valor;
    setValores((prev) => ({ ...prev, [campo]: valorFinal }));
    setErrorGeneral(null);
    if (errores[campo]) {
      setErrores((prev) => ({ ...prev, [campo]: undefined }));
    }
  }

  function enfocarPrimerError(errs: ErroresFormulario) {
    if (errs.nombre_completo) {
      nombreRef.current?.focus();
    } else if (errs.email) {
      emailRef.current?.focus();
    } else if (errs.telefono) {
      telefonoRef.current?.focus();
    } else if (errs.empresa) {
      empresaRef.current?.focus();
    }
  }

  async function manejarSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorGeneral(null);

    const erroresCliente = validarFormularioCliente(valores);
    if (tieneErrores(erroresCliente)) {
      setErrores(erroresCliente);
      setErrorGeneral('Revisa los campos marcados antes de guardar.');
      enfocarPrimerError(erroresCliente);
      const primerMensaje =
        erroresCliente.nombre_completo ??
        erroresCliente.email ??
        erroresCliente.telefono ??
        erroresCliente.empresa;
      toast.warning('Revisa los datos del formulario', {
        description: primerMensaje,
      });
      return;
    }

    const payload = normalizarPayloadCliente(valores);

    try {
      await onGuardar(payload, clienteEditar?.id);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.detalles && err.detalles.length > 0) {
          const erroresServidor: ErroresFormulario = {};
          for (const detalle of err.detalles) {
            const campo = detalle.campo as keyof ClienteFormValues;
            if (
              campo === 'nombre_completo' ||
              campo === 'email' ||
              campo === 'telefono' ||
              campo === 'empresa'
            ) {
              erroresServidor[campo] = detalle.mensaje;
            }
          }
          setErrores(erroresServidor);
          setErrorGeneral(err.message);
          enfocarPrimerError(erroresServidor);
          return;
        }
        setErrorGeneral(err.message);
        return;
      }

      setErrorGeneral('No se pudo guardar el cliente. Inténtalo de nuevo.');
    }
  }

  const esEdicion = clienteEditar !== null;
  const digitosTelefono = valores.telefono.length;

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      role="presentation"
      onClick={() => {
        if (!guardando) onCerrar();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        className="modal-panel w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200/90"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 pb-4">
          <div>
            <h2 id={tituloId} className="text-lg font-semibold text-slate-900">
              {esEdicion ? 'Editar cliente' : 'Nuevo cliente'}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {esEdicion
                ? 'Actualiza los datos del cliente seleccionado.'
                : 'Completa los campos obligatorios para registrar un cliente.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            disabled={guardando}
            aria-label="Cerrar formulario"
            className="btn-press rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form noValidate onSubmit={manejarSubmit} className="mt-5 space-y-4">
          {errorGeneral && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-sm text-amber-950"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                aria-hidden="true"
              />
              <span>{errorGeneral}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="cliente-nombre"
              className="block text-sm font-medium text-slate-800"
            >
              Nombre completo <span className="text-red-600">*</span>
            </label>
            <div className="relative mt-1.5">
              <User
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={nombreRef}
                id="cliente-nombre"
                name="nombre_completo"
                type="text"
                required
                autoComplete="name"
                value={valores.nombre_completo}
                onChange={(e) => actualizarCampo('nombre_completo', e.target.value)}
                aria-invalid={Boolean(errores.nombre_completo)}
                aria-describedby={errores.nombre_completo ? 'error-nombre' : undefined}
                placeholder="Ej. María Fernanda Torres"
                className={`block w-full rounded-lg border py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errores.nombre_completo
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-blue-600 focus:ring-blue-200'
                }`}
              />
            </div>
            {errores.nombre_completo && (
              <p id="error-nombre" className="mt-1 text-xs font-medium text-red-600">
                {errores.nombre_completo}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="cliente-email"
              className="block text-sm font-medium text-slate-800"
            >
              Correo electrónico <span className="text-red-600">*</span>
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={emailRef}
                id="cliente-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={valores.email}
                onChange={(e) => actualizarCampo('email', e.target.value)}
                aria-invalid={Boolean(errores.email)}
                aria-describedby={errores.email ? 'error-email' : undefined}
                placeholder="Ej. maria@empresa.com"
                className={`block w-full rounded-lg border py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errores.email
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-blue-600 focus:ring-blue-200'
                }`}
              />
            </div>
            {errores.email && (
              <p id="error-email" className="mt-1 text-xs font-medium text-red-600">
                {errores.email}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="cliente-telefono"
                className="block text-sm font-medium text-slate-800"
              >
                Teléfono{' '}
                <span className="text-xs font-normal text-slate-500">
                  (opcional, 10 dígitos)
                </span>
              </label>
              <span
                className={`tabular text-xs font-medium ${
                  digitosTelefono === 0
                    ? 'text-slate-400'
                    : digitosTelefono === 10
                      ? 'text-emerald-600'
                      : 'text-amber-600'
                }`}
              >
                {digitosTelefono}/10
              </span>
            </div>
            <div className="relative mt-1.5">
              <Phone
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={telefonoRef}
                id="cliente-telefono"
                name="telefono"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                pattern="[0-9]{10}"
                autoComplete="tel-national"
                value={valores.telefono}
                onChange={(e) => actualizarCampo('telefono', e.target.value)}
                aria-invalid={Boolean(errores.telefono)}
                aria-describedby={errores.telefono ? 'error-telefono' : undefined}
                placeholder="Ej. 5541208891"
                className={`tabular block w-full rounded-lg border py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errores.telefono
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-blue-600 focus:ring-blue-200'
                }`}
              />
            </div>
            {errores.telefono && (
              <p id="error-telefono" className="mt-1 text-xs font-medium text-red-600">
                {errores.telefono}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="cliente-empresa"
              className="block text-sm font-medium text-slate-800"
            >
              Empresa <span className="text-red-600">*</span>
            </label>
            <div className="relative mt-1.5">
              <Building2
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={empresaRef}
                id="cliente-empresa"
                name="empresa"
                type="text"
                required
                autoComplete="organization"
                value={valores.empresa}
                onChange={(e) => actualizarCampo('empresa', e.target.value)}
                aria-invalid={Boolean(errores.empresa)}
                aria-describedby={errores.empresa ? 'error-empresa' : undefined}
                placeholder="Ej. Soluciones Norte S.A."
                className={`block w-full rounded-lg border py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errores.empresa
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-blue-600 focus:ring-blue-200'
                }`}
              />
            </div>
            {errores.empresa && (
              <p id="error-empresa" className="mt-1 text-xs font-medium text-red-600">
                {errores.empresa}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200/80 pt-4">
            <button
              type="button"
              onClick={onCerrar}
              disabled={guardando}
              className="btn-press rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="btn-press rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {guardando
                ? 'Guardando...'
                : esEdicion
                  ? 'Guardar cambios'
                  : 'Crear cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
