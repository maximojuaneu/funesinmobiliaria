/** Escapa texto para pegarlo en el HTML de un mail sin que pueda traer etiquetas ni links armados. */
export function esc(v: unknown): string {
  return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\n/g, '<br>')
}

/** ¿Parece texto escrito por una persona? Descarta cadenas al azar tipo "wGPMBouxKCiacNEx" y nombres con links. */
export function pareceTexto(v: unknown, opts: { min?: number; max?: number } = {}): boolean {
  const s = String(v ?? '').trim()
  if (s.length < (opts.min ?? 2) || s.length > (opts.max ?? 120)) return false
  if (/https?:\/\/|www\.|<|>/i.test(s)) return false
  // Palabra de 12+ letras con 2 o más saltos de minúscula a mayúscula adentro: típico de texto aleatorio
  for (const palabra of s.split(/\s+/)) {
    if (palabra.length > 30) return false
    if (palabra.length >= 8 && (palabra.match(/[a-záéíóúñ][A-ZÁÉÍÓÚÑ]/g) ?? []).length >= 2) return false
    // 6+ consonantes seguidas no ocurre en español
    if (/[bcdfghjklmnñpqrstvwxyz]{6,}/i.test(palabra)) return false
  }
  return /[aeiouáéíóú]/i.test(s) || /\d/.test(s)
}

export const esEmail = (v: unknown) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(String(v ?? '').trim()) && String(v).length <= 120

export function esTelefono(v: unknown): boolean {
  const s = String(v ?? '').trim()
  return /^[\d\s()+\-.]+$/.test(s) && s.replace(/\D/g, '').length >= 6 && s.replace(/\D/g, '').length <= 15
}
