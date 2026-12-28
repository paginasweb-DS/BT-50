const aCentavos = (valor) => Math.round(Number(valor) * 100)

const calcularIvaCentavos = (centavos, ivaRate) => {
  const ivaBps = Math.round((Number(ivaRate) || 0) * 10000)
  return Math.floor((centavos * ivaBps + 5000) / 10000)
}

export const tieneSubtotal = (item) =>
  item.subtotal !== null && item.subtotal !== undefined && item.subtotal !== ''

export function calcularFilaMantenimiento(item, kmActual, avisoKm, ivaRate) {
  const intervalo =
    item.intervaloKm !== null && item.intervaloKm !== '' ? Number(item.intervaloKm) : null
  const kmUlt =
    item.kmUltCambio !== null && item.kmUltCambio !== '' ? Number(item.kmUltCambio) : null

  let proximoKm = null
  let restantes = null
  let estado = 'REGISTRADO'
  let tono = 'info'

  if (kmUlt === null || Number.isNaN(kmUlt)) {
    estado = 'FALTA KM'
    tono = 'neutral'
  } else if (intervalo !== null && !Number.isNaN(intervalo)) {
    proximoKm = kmUlt + intervalo
    restantes = proximoKm - kmActual
    if (restantes <= 0) {
      estado = 'VENCIDO'
      tono = 'danger'
    } else if (restantes <= avisoKm) {
      estado = 'PRÓXIMO'
      tono = 'warn'
    } else {
      estado = 'AL DÍA'
      tono = 'ok'
    }
  }

  let subtotal = null
  let iva = null
  let total = null

  if (tieneSubtotal(item) && !Number.isNaN(Number(item.subtotal))) {
    const subCent = aCentavos(item.subtotal)
    const ivaCent = item.conIva ? calcularIvaCentavos(subCent, ivaRate) : 0
    subtotal = subCent / 100
    iva = ivaCent / 100
    total = (subCent + ivaCent) / 100
  }

  return { proximoKm, restantes, estado, tono, subtotal, iva, total }
}

export function calcularTotalesMantenimiento(items, ivaRate) {
  let subtotalCent = 0
  let gravadoCent = 0

  for (const item of items) {
    if (!tieneSubtotal(item) || Number.isNaN(Number(item.subtotal))) continue
    const cent = aCentavos(item.subtotal)
    subtotalCent += cent
    if (item.conIva) gravadoCent += cent
  }

  const ivaCent = calcularIvaCentavos(gravadoCent, ivaRate)
  const totalCent = subtotalCent + ivaCent

  return {
    subtotal: subtotalCent / 100,
    iva: ivaCent / 100,
    total: totalCent / 100,
  }
}

export function fmtKm(n) {
  if (n === null || n === undefined || n === '' || Number.isNaN(Number(n))) return ''
  const signo = Number(n) < 0 ? '-' : ''
  return signo + String(Math.abs(Math.round(Number(n)))).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export function fmtMoney(n) {
  if (n === null || n === undefined || n === '' || Number.isNaN(Number(n))) return ''
  const abs = Math.abs(Number(n))
  const [ent, dec] = abs.toFixed(2).split('.')
  const entFmt = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `${Number(n) < 0 ? '-' : ''}$${entFmt},${dec}`
}

export function fmtFecha(iso) {
  if (!iso) return ''
  const parts = String(iso).split('-')
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : iso
}