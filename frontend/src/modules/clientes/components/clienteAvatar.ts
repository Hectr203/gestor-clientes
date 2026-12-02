const TONOS_AVATAR = [
  'bg-blue-50 text-blue-700 ring-blue-200/70',
  'bg-emerald-50 text-emerald-700 ring-emerald-200/70',
  'bg-amber-50 text-amber-800 ring-amber-200/70',
  'bg-violet-50 text-violet-700 ring-violet-200/70',
  'bg-rose-50 text-rose-700 ring-rose-200/70',
  'bg-cyan-50 text-cyan-800 ring-cyan-200/70',
] as const;

export function obtenerIniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
}

export function obtenerTonoAvatar(id: number): string {
  return TONOS_AVATAR[Math.abs(id) % TONOS_AVATAR.length];
}
