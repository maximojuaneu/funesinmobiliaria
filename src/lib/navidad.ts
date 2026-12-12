// Decoración navideña: visible del 1 de diciembre al 6 de enero (hora de Argentina), todos los años.
// Para sacarla antes, alcanza con devolver false acá.
export function esNavidad(fecha: Date = new Date()): boolean {
  const [mes, dia] = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Argentina/Buenos_Aires',
    month: 'numeric',
    day: 'numeric',
  }).format(fecha).split('/').map(Number)
  return mes === 12 || (mes === 1 && dia <= 6)
}
