(() => {
  'use strict'

  // ================= DATOS SEMILLA =================
  const VEHICULO = {
    modelo: 'Mazda BT-50 STD FL 2.2 CD 4X2 TM (2014)',
    placa: 'PCG4452',
    taller: 'Tecnicentro Automotriz DC',
    ivaDefault: 0.15,
    avisoKmDefault: 350,
    kmBase: 590215,
    tarifaDiaDefault: 25,
  }

  const MANTENIMIENTO_INICIAL = [
    {
      id: 1,
      componente: 'Aceite de motor (20W50) y filtro de aceite',
      intervaloKm: 8500,
      fechaUltCambio: '2026-11-06',
      kmUltCambio: 589457,
      subtotal: null,
      conIva: true,
      notas: '',
      destacado: false,
    },
    {
      id: 2,
      componente: 'Filtro de aire rígido (Cód. AA-6558)',
      intervaloKm: 10000,
      fechaUltCambio: '2026-11-06',
      kmUltCambio: 589457,
      subtotal: null,
      conIva: true,
      notas: '',
      destacado: false,
    },
    {
      id: 3,
      componente: 'Aceite de transmisión (caja) SAE 80W90',
      intervaloKm: 35000,
      fechaUltCambio: '2026-12-23',
      kmUltCambio: 590191,
      subtotal: 28.7,
      conIva: true,
      notas: '',
      destacado: false,
    },
    {
      id: 4,
      componente: 'Aceite de diferencial (corona) SAE 80W90',
      intervaloKm: 35000,
      fechaUltCambio: '2026-12-23',
      kmUltCambio: 590191,
      subtotal: 19.13,
      conIva: true,
      notas: '',
      destacado: false,
    },
    {
      id: 5,
      componente: 'Kit de distribución (banda BDD01)',
      intervaloKm: 90000,
      fechaUltCambio: '2026-09-14',
      kmUltCambio: 584135,
      subtotal: null,
      conIva: true,
      notas: '',
      destacado: false,
    },
    {
      id: 6,
      componente: 'Pastillas de freno (delanteras)',
      intervaloKm: 25000,
      fechaUltCambio: '2026-10-12',
      kmUltCambio: 587538,
      subtotal: null,
      conIva: true,
      notas: '',
      destacado: false,
    },
    {
      id: 7,
      componente: 'Alineación y balanceo',
      intervaloKm: 10000,
      fechaUltCambio: '2026-10-12',
      kmUltCambio: 587538,
      subtotal: null,
      conIva: true,
      notas: '',
      destacado: false,
    },
    {
      id: 8,
      componente: 'Tren delantero, dirección y suspensión',
      intervaloKm: 50000,
      fechaUltCambio: '2026-10-12',
      kmUltCambio: 587538,
      subtotal: null,
      conIva: true,
      notas: '',
      destacado: false,
    },
    {
      id: 9,
      componente: 'Discos de freno delanteros y rulimanes',
      intervaloKm: 60000,
      fechaUltCambio: '2026-10-12',
      kmUltCambio: 587538,
      subtotal: null,
      conIva: true,
      notas: '',
      destacado: false,
    },
    {
      id: 10,
      componente: 'Retenedor de cardán y sellador de caja',
      intervaloKm: null,
      fechaUltCambio: '2026-01-30',
      kmUltCambio: 555328,
      subtotal: null,
      conIva: true,
      notas: '',
      destacado: true,
    },
    {
      id: 11,
      componente: 'Foco de faro delantero H4 (12V, P43T, 60-55W)',
      intervaloKm: null,
      fechaUltCambio: '2026-01-19',
      kmUltCambio: 553917,
      subtotal: null,
      conIva: true,
      notas: '',
      destacado: true,
    },
    {
      id: 12,
      componente: 'Bateria',
      intervaloKm: 50000,
      fechaUltCambio: '2026-10-23',
      kmUltCambio: 587798,
      subtotal: null,
      conIva: true,
      notas: '',
      destacado: false,
    },
  ]

  const STORAGE_KEY = 'bt50_vite_react_2027_excel_v4'

  const ESTADO_CLASS = {
    ok: 'estado-ok',
    warn: 'estado-warn',
    danger: 'estado-danger',
    info: 'estado-info',
    neutral: 'estado-neutral',
  }

  const ICON_PENCIL = `<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"></path><path d="m15 5 4 4"></path></svg>`
  const ICON_TRASH = `<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path><path d="M3 6h18"></path><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`

  // ================= UTILIDADES Y CÁLCULOS =================
  const escapeHtml = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')

  const aCentavos = (valor) => Math.round(Number(valor) * 100)

  const calcularIvaCentavos = (centavos, ivaRate) => {
    const ivaBps = Math.round((Number(ivaRate) || 0) * 10000)
    return Math.floor((centavos * ivaBps + 5000) / 10000)
  }

  const tieneSubtotal = (item) =>
    item.subtotal !== null && item.subtotal !== undefined && item.subtotal !== ''

  function calcularFilaMantenimiento(item, kmActual, avisoKm, ivaRate) {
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

  function calcularTotalesMantenimiento(items, ivaRate) {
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

  function fmtKm(n) {
    if (n === null || n === undefined || n === '' || Number.isNaN(Number(n))) return ''
    const signo = Number(n) < 0 ? '-' : ''
    return signo + String(Math.abs(Math.round(Number(n)))).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }

  function fmtMoney(n) {
    if (n === null || n === undefined || n === '' || Number.isNaN(Number(n))) return ''
    const abs = Math.abs(Number(n))
    const [ent, dec] = abs.toFixed(2).split('.')
    const entFmt = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    return `${Number(n) < 0 ? '-' : ''}$${entFmt},${dec}`
  }

  function fmtFecha(iso) {
    if (!iso) return ''
    const parts = String(iso).split('-')
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : iso
  }

  function crearEnero2027(kmBase) {
    const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
    const rows = []
    for (let d = 2; d <= 31; d++) {
      const dt = new Date(2027, 0, d)
      const iso = `2027-01-${String(d).padStart(2, '0')}`
      rows.push({
        id: iso,
        fecha: iso,
        dia: dias[dt.getDay()],
        semana: Math.floor((d - 2) / 7) + 1,
        estado: dt.getDay() === 0 ? 'Descanso' : 'Trabajado',
        kmInicial: d === 2 ? kmBase : '',
        kmFinal: '',
      })
    }
    return rows
  }

  function crearDatosIniciales() {
    return {
      iva: VEHICULO.ivaDefault,
      avisoKm: VEHICULO.avisoKmDefault,
      tarifaDia: VEHICULO.tarifaDiaDefault,
      mantenimiento: MANTENIMIENTO_INICIAL.map((item) => ({ ...item })),
      diario: crearEnero2027(VEHICULO.kmBase),
    }
  }

  function cargarEstado() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed && Array.isArray(parsed.mantenimiento) && Array.isArray(parsed.diario)) {
          return parsed
        }
      }
    } catch (err) {
      console.error('Error leyendo localStorage:', err)
    }
    return crearDatosIniciales()
  }

  function guardarEstado() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data))
    } catch (err) {
      console.error('Error guardando localStorage:', err)
    }
  }

  function getKmActual() {
    let maxKm = VEHICULO.kmBase
    for (const r of state.data.diario) {
      if (Number(r.kmInicial) > maxKm) maxKm = Number(r.kmInicial)
      if (Number(r.kmFinal) > maxKm) maxKm = Number(r.kmFinal)
    }
    for (const m of state.data.mantenimiento) {
      if (Number(m.kmUltCambio) > maxKm) maxKm = Number(m.kmUltCambio)
    }
    return maxKm
  }

  function getTotalKmRecorridos() {
    return state.data.diario.reduce((sum, r) => {
      if (r.kmInicial !== '' && r.kmFinal !== '') {
        return sum + Math.max(0, Number(r.kmFinal) - Number(r.kmInicial))
      }
      return sum
    }, 0)
  }

  function getResumenSemanal() {
    const map = new Map()
    for (const r of state.data.diario) {
      const cur = map.get(r.semana) || {
        semana: r.semana,
        trabajados: 0,
        descanso: 0,
        ingresos: 0,
        km: 0,
      }
      if (r.estado === 'Trabajado') {
        cur.trabajados += 1
        cur.ingresos += Number(state.data.tarifaDia) || 0
      } else {
        cur.descanso += 1
      }
      if (r.kmInicial !== '' && r.kmFinal !== '') {
        cur.km += Math.max(0, Number(r.kmFinal) - Number(r.kmInicial))
      }
      map.set(r.semana, cur)
    }
    return [...map.values()].sort((a, b) => a.semana - b.semana)
  }

  // ================= EXPORTACIÓN EXCEL (.xlsx) =================
  const parseIsoDate = (iso) => {
    if (!iso) return null
    const [y, m, d] = String(iso).split('-').map(Number)
    if (!y || !m || !d) return null
    return new Date(Date.UTC(y, m - 1, d))
  }

  const borderThin = {
    top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  }

  async function exportarExcelBonito({ data, kmActual, totalKmRecorridos }) {
    if (typeof window.ExcelJS === 'undefined') {
      throw new Error('La librería ExcelJS no pudo cargarse. Verifica tu conexión a internet e intenta de nuevo.')
    }

    const wb = new window.ExcelJS.Workbook()
    wb.creator = VEHICULO.taller
    wb.created = new Date()

    const ivaRate = Number(data.iva) || 0
    const avisoKm = Number(data.avisoKm) || 0
    const tarifaDia = Number(data.tarifaDia) || 0

    // ================= HOJA 1: MANTENIMIENTO =================
    const ws = wb.addWorksheet('Mantenimiento', {
      views: [{ showGridLines: true, state: 'frozen', ySplit: 6 }],
    })

    // Título
    ws.mergeCells('A1:L1')
    const titleCell = ws.getCell('A1')
    titleCell.value = `${VEHICULO.modelo} · Placa ${VEHICULO.placa} — ${VEHICULO.taller}`
    titleCell.font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FFFFFFFF' } }
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } }
    titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 }
    ws.getRow(1).height = 28

    // Barra de parámetros (fila 3)
    ws.getRow(3).height = 24
    const params = [
      [1, 'Km Actual (Auto):', 'DBEAFE', 'left'],
      [2, kmActual, 'E2E8F0', 'center', '#,##0'],
      [3, 'Total Km Recorridos:', 'DBEAFE', 'left'],
      [4, totalKmRecorridos, 'E2E8F0', 'center', '#,##0'],
      [5, 'Aviso Previo (Km):', 'DBEAFE', 'left'],
      [6, avisoKm, 'F4B084', 'center', '#,##0'],
      [7, 'IVA (%):', 'DBEAFE', 'left'],
      [8, ivaRate, 'FEF3C7', 'center', '0%'],
    ]
    for (const [col, val, argb, align, numFmt] of params) {
      const c = ws.getCell(3, col)
      c.value = val
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${argb}` } }
      c.font = { name: 'Calibri', size: 10, bold: col % 2 === 0, color: { argb: 'FF0F172A' } }
      c.alignment = { vertical: 'middle', horizontal: align }
      c.border = borderThin
      if (numFmt) c.numFmt = numFmt
    }
    ws.mergeCells('I3:L3')
    const tip = ws.getCell('I3')
    tip.value = 'Generado desde el panel BT-50 · Fórmulas automáticas en Próximo, Restantes, IVA y Total'
    tip.font = { name: 'Calibri', size: 9, italic: true, color: { argb: 'FF475569' } }
    tip.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFBEB' } }
    tip.alignment = { vertical: 'middle', indent: 1 }
    tip.border = borderThin

    // Encabezados de tabla (fila 5-6 combinados)
    const headers = [
      'Componente / Servicio',
      'Intervalo (Km)',
      'Fecha Últ. Cambio',
      'Km Últ. Cambio',
      'Próximo Cambio (Km)',
      'Km Restantes',
      'Estado / Alerta',
      'Subtotal ($)',
      '¿Con IVA?',
      'IVA ($)',
      'Total ($)',
      'Notas / Taller',
    ]
    ws.getRow(5).height = 22
    ws.getRow(6).height = 18
    headers.forEach((h, i) => {
      const col = i + 1
      ws.mergeCells(5, col, 6, col)
      const cell = ws.getCell(5, col)
      cell.value = h
      cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } }
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF234385' } }
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
      for (let r = 5; r <= 6; r++) ws.getCell(r, col).border = borderThin
    })

    // Filas de datos
    const startRow = 7
    const gravadoCells = []

    data.mantenimiento.forEach((m, idx) => {
      const r = startRow + idx
      const calc = calcularFilaMantenimiento(m, kmActual, avisoKm, ivaRate)
      const row = ws.getRow(r)
      row.height = 22

      const hasSub = tieneSubtotal(m) && !Number.isNaN(Number(m.subtotal))
      const subVal = hasSub ? Number(m.subtotal) : null
      const fechaObj = parseIsoDate(m.fechaUltCambio)

      ws.getCell(r, 1).value = m.componente
      ws.getCell(r, 2).value = m.intervaloKm ? Number(m.intervaloKm) : null
      ws.getCell(r, 3).value = fechaObj || m.fechaUltCambio || ''
      ws.getCell(r, 4).value = m.kmUltCambio !== '' ? Number(m.kmUltCambio) : null

      // Fórmulas Excel en Próximo Cambio y Km Restantes
      ws.getCell(r, 5).value = {
        formula: `=IF(AND(D${r}<>"",B${r}<>""),D${r}+B${r},"")`,
      }
      ws.getCell(r, 6).value = {
        formula: `=IF(E${r}="","",E${r}-$B$3)`,
      }
      ws.getCell(r, 7).value = {
        formula: `=IF(D${r}="","FALTA KM",IF(E${r}="","REGISTRADO",IF(F${r}<=0,"VENCIDO",IF(F${r}<=$F$3,"PRÓXIMO","AL DÍA"))))`,
      }

      ws.getCell(r, 8).value = subVal
      ws.getCell(r, 9).value = m.conIva ? 'Sí' : 'No'

      // IVA y Total por fila
      ws.getCell(r, 10).value = {
        formula: `=IF(H${r}="","",IF(I${r}="Sí",ROUND(H${r}*$H$3,2),0))`,
      }
      ws.getCell(r, 11).value = {
        formula: `=IF(H${r}="","",H${r}+J${r})`,
      }
      ws.getCell(r, 12).value = m.notas || ''

      if (hasSub && m.conIva) gravadoCells.push(`H${r}`)

      // Formatos numéricos y de fecha
      ws.getCell(r, 2).numFmt = '#,##0'
      if (fechaObj) ws.getCell(r, 3).numFmt = 'dd/mm/yyyy'
      ws.getCell(r, 4).numFmt = '#,##0'
      ws.getCell(r, 5).numFmt = '#,##0'
      ws.getCell(r, 6).numFmt = '#,##0'
      ws.getCell(r, 8).numFmt = '$#,##0.00'
      ws.getCell(r, 10).numFmt = '$#,##0.00'
      ws.getCell(r, 11).numFmt = '$#,##0.00'

      // Colores
      const baseFill = m.destacado ? 'FFFEF08A' : 'FFFFFFFF'
      for (let c = 1; c <= 12; c++) {
        const cell = ws.getCell(r, c)
        cell.border = borderThin
        cell.font = {
          name: 'Calibri',
          size: 10,
          bold: c === 1 || c === 6 || c === 11,
          color: { argb: 'FF0F172A' },
        }
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: baseFill } }
        if (c === 1 || c === 12) cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true }
        else if (c === 3 || c === 7 || c === 9) cell.alignment = { vertical: 'middle', horizontal: 'center' }
        else cell.alignment = { vertical: 'middle', horizontal: 'right' }
      }

      if (!m.destacado) {
        ws.getCell(r, 3).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFBEB' } }
        ws.getCell(r, 4).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFBEB' } }
      }

      const estadoCell = ws.getCell(r, 7)
      estadoCell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF0F172A' } }
      if (m.destacado) {
        estadoCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF08A' } }
      } else if (calc.tono === 'ok') {
        estadoCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } }
      } else if (calc.tono === 'warn') {
        estadoCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } }
      } else if (calc.tono === 'danger') {
        estadoCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } }
      } else {
        estadoCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0F2FE' } }
      }
    })

    // Fila de totales
    const totalRow = startRow + data.mantenimiento.length
    ws.getRow(totalRow).height = 24
    ws.mergeCells(totalRow, 1, totalRow, 7)
    const lblTot = ws.getCell(totalRow, 1)
    lblTot.value = 'TOTAL INVERTIDO EN MANTENIMIENTO ($)'
    lblTot.alignment = { vertical: 'middle', horizontal: 'right' }

    const subFormula = `=SUM(H${startRow}:H${totalRow - 1})`
    const gravFormula = gravadoCells.length ? `SUM(${gravadoCells.join(',')})` : '0'
    ws.getCell(totalRow, 8).value = { formula: subFormula }
    ws.getCell(totalRow, 9).value = '—'
    ws.getCell(totalRow, 10).value = { formula: `=ROUND(${gravFormula}*$H$3,2)` }
    ws.getCell(totalRow, 11).value = { formula: `=H${totalRow}+J${totalRow}` }

    for (let c = 1; c <= 12; c++) {
      const cell = ws.getCell(totalRow, c)
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } }
      cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF0F172A' } }
      cell.border = borderThin
      if (c === 8 || c === 10 || c === 11) {
        cell.numFmt = '$#,##0.00'
        cell.alignment = { vertical: 'middle', horizontal: 'right' }
      } else if (c === 9) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' }
      }
    }

    const widths = [42, 14, 15, 15, 18, 15, 15, 14, 11, 12, 14, 30]
    widths.forEach((w, i) => {
      ws.getColumn(i + 1).width = w
    })

    // ================= HOJA 2: REGISTRO DIARIO =================
    const wsD = wb.addWorksheet('Registro Diario', {
      views: [{ showGridLines: true, state: 'frozen', ySplit: 1 }],
    })
    const dHeaders = ['Fecha', 'Día', 'Semana', 'Estado', 'Ingreso ($)', 'Km Inicial', 'Km Final', 'Recorridos']
    wsD.addRow(dHeaders)
    wsD.getRow(1).height = 24
    dHeaders.forEach((_, i) => {
      const c = wsD.getCell(1, i + 1)
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF234385' } }
      c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } }
      c.alignment = { vertical: 'middle', horizontal: 'center' }
      c.border = borderThin
    })

    data.diario.forEach((r, idx) => {
      const rowNum = idx + 2
      const fechaObj = parseIsoDate(r.fecha)
      wsD.getCell(rowNum, 1).value = fechaObj || r.fecha
      wsD.getCell(rowNum, 2).value = r.dia
      wsD.getCell(rowNum, 3).value = r.semana
      wsD.getCell(rowNum, 4).value = r.estado
      wsD.getCell(rowNum, 5).value = {
        formula: `=IF(D${rowNum}="Trabajado",'Resumen Semanal'!$G$2,0)`,
      }
      wsD.getCell(rowNum, 6).value = r.kmInicial !== '' ? Number(r.kmInicial) : null
      wsD.getCell(rowNum, 7).value = r.kmFinal !== '' ? Number(r.kmFinal) : null
      wsD.getCell(rowNum, 8).value = {
        formula: `=IF(AND(F${rowNum}<>"",G${rowNum}<>""),G${rowNum}-F${rowNum},"")`,
      }

      if (fechaObj) wsD.getCell(rowNum, 1).numFmt = 'dd/mm/yyyy'
      wsD.getCell(rowNum, 5).numFmt = '$#,##0.00'
      wsD.getCell(rowNum, 6).numFmt = '#,##0'
      wsD.getCell(rowNum, 7).numFmt = '#,##0'
      wsD.getCell(rowNum, 8).numFmt = '#,##0'

      for (let c = 1; c <= 8; c++) {
        const cell = wsD.getCell(rowNum, c)
        cell.border = borderThin
        cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF0F172A' } }
        if (r.estado === 'Descanso') {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } }
        }
      }
    })
    ;[14, 14, 10, 14, 14, 14, 14, 14].forEach((w, i) => {
      wsD.getColumn(i + 1).width = w
    })

    // ================= HOJA 3: RESUMEN SEMANAL =================
    const wsR = wb.addWorksheet('Resumen Semanal', {
      views: [{ showGridLines: true }],
    })
    wsR.getCell('F2').value = 'Tarifa Día ($):'
    wsR.getCell('F2').font = { bold: true }
    wsR.getCell('G2').value = tarifaDia
    wsR.getCell('G2').numFmt = '$#,##0.00'
    wsR.getCell('G2').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } }
    wsR.getCell('G2').border = borderThin

    const rHeaders = ['Semana', 'Días Trabajados', 'Días Descanso', 'Ingresos ($)', 'Km Recorridos']
    rHeaders.forEach((h, i) => {
      const c = wsR.getCell(1, i + 1)
      c.value = h
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF234385' } }
      c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } }
      c.alignment = { vertical: 'middle', horizontal: 'center' }
      c.border = borderThin
    })
    wsR.getRow(1).height = 24

    const semanas = [...new Set(data.diario.map((r) => r.semana))].sort((a, b) => a - b)
    semanas.forEach((sem, idx) => {
      const r = idx + 2
      const lastD = data.diario.length + 1
      wsR.getCell(r, 1).value = `Semana ${sem}`
      wsR.getCell(r, 2).value = {
        formula: `=COUNTIFS('Registro Diario'!$C$2:$C$${lastD},${sem},'Registro Diario'!$D$2:$D$${lastD},"Trabajado")`,
      }
      wsR.getCell(r, 3).value = {
        formula: `=COUNTIFS('Registro Diario'!$C$2:$C$${lastD},${sem},'Registro Diario'!$D$2:$D$${lastD},"Descanso")`,
      }
      wsR.getCell(r, 4).value = { formula: `=B${r}*$G$2` }
      wsR.getCell(r, 5).value = {
        formula: `=SUMIFS('Registro Diario'!$H$2:$H$${lastD},'Registro Diario'!$C$2:$C$${lastD},${sem})`,
      }
      wsR.getCell(r, 4).numFmt = '$#,##0.00'
      wsR.getCell(r, 5).numFmt = '#,##0'
      for (let c = 1; c <= 5; c++) {
        wsR.getCell(r, c).border = borderThin
        wsR.getCell(r, c).font = { name: 'Calibri', size: 10 }
      }
    })
    ;[16, 16, 16, 16, 16, 16, 14].forEach((w, i) => {
      wsR.getColumn(i + 1).width = w
    })

    // Descargar .xlsx
    const buffer = await wb.xlsx.writeBuffer()
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `BT50-${VEHICULO.placa}-Control-2027.xlsx`
    a.click()
    URL.revokeObjectURL(url)
  }

  // ================= ESTADO DE LA APLICACIÓN =================
  const state = {
    tab: 'mantenimiento',
    busqueda: '',
    filtroEstado: 'TODOS',
    editingId: null,
    toastTimer: null,
    data: cargarEstado(),
  }

  // ================= REFERENCIAS DOM =================
  const els = {
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toast-message'),
    headerSubtitle: document.getElementById('header-subtitle'),
    headerTitle: document.getElementById('header-title'),
    btnExportExcel: document.getElementById('btn-export-excel'),
    btnExportJson: document.getElementById('btn-export-json'),
    inputImportJson: document.getElementById('input-import-json'),
    btnReset: document.getElementById('btn-reset'),
    tabBtns: document.querySelectorAll('.tab-btn'),
    mantenimientoFilters: document.getElementById('mantenimiento-filters'),
    inputBusqueda: document.getElementById('input-busqueda'),
    selectFiltroEstado: document.getElementById('select-filtro-estado'),
    btnNuevoCambio: document.getElementById('btn-nuevo-cambio'),
    panelMantenimiento: document.getElementById('panel-mantenimiento'),
    panelDiario: document.getElementById('panel-diario'),
    panelResumen: document.getElementById('panel-resumen'),
    valKmActual: document.getElementById('val-km-actual'),
    valKmRecorridos: document.getElementById('val-km-recorridos'),
    inputAvisoKm: document.getElementById('input-aviso-km'),
    inputIvaPct: document.getElementById('input-iva-pct'),
    tbodyMantenimiento: document.getElementById('tbody-mantenimiento'),
    tfootMantenimiento: document.getElementById('tfoot-mantenimiento'),
    tbodyDiario: document.getElementById('tbody-diario'),
    inputTarifaDia: document.getElementById('input-tarifa-dia'),
    resumenBars: document.getElementById('resumen-bars'),
    tbodyResumen: document.getElementById('tbody-resumen'),
    modalOverlay: document.getElementById('modal-overlay'),
    modalTitle: document.getElementById('modal-title'),
    btnModalClose: document.getElementById('btn-modal-close'),
    btnModalCancel: document.getElementById('btn-modal-cancel'),
    formMantenimiento: document.getElementById('form-mantenimiento'),
    modalError: document.getElementById('modal-error'),
    modalErrorText: document.getElementById('modal-error-text'),
    fieldComponente: document.getElementById('field-componente'),
    fieldFecha: document.getElementById('field-fecha'),
    fieldKmUlt: document.getElementById('field-km-ult'),
    fieldIntervalo: document.getElementById('field-intervalo'),
    fieldSubtotal: document.getElementById('field-subtotal'),
    fieldConIva: document.getElementById('field-con-iva'),
    labelConIva: document.getElementById('label-con-iva'),
    fieldDestacado: document.getElementById('field-destacado'),
    fieldNotas: document.getElementById('field-notas'),
    btnModalSaveLabel: document.getElementById('btn-modal-save-label'),
  }

  // ================= TOAST =================
  function showToast(msg) {
    if (state.toastTimer) clearTimeout(state.toastTimer)
    els.toastMessage.textContent = msg
    els.toast.classList.remove('hidden')
    state.toastTimer = setTimeout(() => {
      els.toast.classList.add('hidden')
      state.toastTimer = null
    }, 2800)
  }

  // ================= RENDERIZADO =================
  function renderHeader() {
    els.headerSubtitle.textContent = `${VEHICULO.taller} · Placa ${VEHICULO.placa}`
    els.headerTitle.textContent = VEHICULO.modelo
  }

  function renderTabs() {
    els.tabBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === state.tab)
    })
    els.mantenimientoFilters.classList.toggle('hidden', state.tab !== 'mantenimiento')
    els.panelMantenimiento.classList.toggle('hidden', state.tab !== 'mantenimiento')
    els.panelDiario.classList.toggle('hidden', state.tab !== 'diario')
    els.panelResumen.classList.toggle('hidden', state.tab !== 'resumen')
  }

  function renderMantenimientoParams({ syncInputs = true } = {}) {
    els.valKmActual.textContent = fmtKm(getKmActual())
    els.valKmRecorridos.textContent = fmtKm(getTotalKmRecorridos())
    if (syncInputs) {
      els.inputAvisoKm.value = state.data.avisoKm
      els.inputIvaPct.value = Math.round((Number(state.data.iva) || 0) * 100)
    }
  }

  function renderMantenimientoTabla() {
    const kmActual = getKmActual()
    const avisoKm = state.data.avisoKm
    const ivaRate = state.data.iva
    const q = state.busqueda.toLowerCase()

    const calculadas = state.data.mantenimiento.map((m) => ({
      ...m,
      calc: calcularFilaMantenimiento(m, kmActual, avisoKm, ivaRate),
    }))

    const filtradas = calculadas.filter((m) => {
      const matchTexto =
        m.componente.toLowerCase().includes(q) || (m.notas || '').toLowerCase().includes(q)
      const matchEstado = state.filtroEstado === 'TODOS' || m.calc.estado === state.filtroEstado
      return matchTexto && matchEstado
    })

    if (filtradas.length === 0) {
      els.tbodyMantenimiento.innerHTML = `
        <tr>
          <td colspan="13" class="cell-empty">
            No hay registros que coincidan con tu búsqueda.
          </td>
        </tr>`
    } else {
      els.tbodyMantenimiento.innerHTML = filtradas
        .map((m) => {
          const rowClass = m.destacado ? 'row-destacada' : ''
          const amberClass = m.destacado ? '' : 'cell-amber-tint'
          const estadoClass = m.destacado
            ? 'estado-destacado'
            : ESTADO_CLASS[m.calc.tono] || 'estado-info'

          return `
            <tr class="${rowClass}">
              <td class="cell-pad cell-componente">${escapeHtml(m.componente)}</td>
              <td class="cell-pad cell-right font-mono cell-slate-800">${fmtKm(m.intervaloKm)}</td>
              <td class="cell-pad cell-center font-mono cell-slate-800 whitespace-nowrap ${amberClass}">${escapeHtml(fmtFecha(m.fechaUltCambio))}</td>
              <td class="cell-pad cell-right font-mono cell-slate-800 ${amberClass}">${fmtKm(m.kmUltCambio)}</td>
              <td class="cell-pad cell-right font-mono cell-slate-900">${fmtKm(m.calc.proximoKm)}</td>
              <td class="cell-pad cell-right font-mono cell-bold cell-slate-900">${fmtKm(m.calc.restantes)}</td>
              <td class="estado-cell ${estadoClass}">${escapeHtml(m.calc.estado)}</td>
              <td class="cell-pad cell-right font-mono cell-slate-800">${fmtMoney(m.calc.subtotal)}</td>
              <td class="cell-pad cell-center cell-semibold cell-slate-800">${m.conIva ? 'Sí' : 'No'}</td>
              <td class="cell-pad cell-right font-mono cell-slate-800">${fmtMoney(m.calc.iva)}</td>
              <td class="cell-pad cell-right font-mono cell-bold cell-slate-900">${fmtMoney(m.calc.total)}</td>
              <td class="cell-pad cell-slate-700">${escapeHtml(m.notas || '')}</td>
              <td class="cell-pad-sm cell-center whitespace-nowrap">
                <div class="row-actions">
                  <button
                    type="button"
                    class="btn-row-edit"
                    data-action="edit"
                    data-id="${escapeHtml(m.id)}"
                    title="Editar"
                    aria-label="Editar ${escapeHtml(m.componente)}"
                  >${ICON_PENCIL}</button>
                  <button
                    type="button"
                    class="btn-row-delete"
                    data-action="delete"
                    data-id="${escapeHtml(m.id)}"
                    title="Eliminar"
                    aria-label="Eliminar ${escapeHtml(m.componente)}"
                  >${ICON_TRASH}</button>
                </div>
              </td>
            </tr>`
        })
        .join('')
    }

    const totales = calcularTotalesMantenimiento(state.data.mantenimiento, ivaRate)
    els.tfootMantenimiento.innerHTML = `
      <tr>
        <td colspan="7" class="cell-right">TOTAL INVERTIDO EN MANTENIMIENTO ($)</td>
        <td class="cell-right font-mono">${fmtMoney(totales.subtotal)}</td>
        <td class="cell-center">—</td>
        <td class="cell-right font-mono">${fmtMoney(totales.iva)}</td>
        <td class="cell-right font-mono">${fmtMoney(totales.total)}</td>
        <td colspan="2"></td>
      </tr>`
  }

  function renderDiario() {
    els.tbodyDiario.innerHTML = state.data.diario
      .map((r) => {
        const rec =
          r.kmInicial !== '' && r.kmFinal !== ''
            ? Number(r.kmFinal) - Number(r.kmInicial)
            : ''
        const ingreso = r.estado === 'Trabajado' ? state.data.tarifaDia : 0

        return `
          <tr data-diario-id="${escapeHtml(r.id)}">
            <td class="cell-pad-sm cell-center font-mono">${escapeHtml(fmtFecha(r.fecha))}</td>
            <td class="cell-pad-sm">${escapeHtml(r.dia)}</td>
            <td class="cell-pad-sm cell-center">${escapeHtml(r.semana)}</td>
            <td class="cell-pad-sm cell-center">
              <select class="select-diario" data-field="estado" data-id="${escapeHtml(r.id)}">
                <option value="Trabajado"${r.estado === 'Trabajado' ? ' selected' : ''}>Trabajado</option>
                <option value="Descanso"${r.estado === 'Descanso' ? ' selected' : ''}>Descanso</option>
              </select>
            </td>
            <td class="cell-pad-sm cell-right font-mono" data-cell="ingreso">${fmtMoney(ingreso)}</td>
            <td class="cell-pad-sm cell-center">
              <input
                type="number"
                class="input-diario-km"
                data-field="kmInicial"
                data-id="${escapeHtml(r.id)}"
                value="${escapeHtml(r.kmInicial)}"
              />
            </td>
            <td class="cell-pad-sm cell-center">
              <input
                type="number"
                class="input-diario-km"
                data-field="kmFinal"
                data-id="${escapeHtml(r.id)}"
                value="${escapeHtml(r.kmFinal)}"
              />
            </td>
            <td class="cell-pad-sm cell-right font-mono" data-cell="recorridos">${rec !== '' ? `${fmtKm(rec)} km` : ''}</td>
          </tr>`
      })
      .join('')
  }

  function renderResumen({ syncInput = true } = {}) {
    if (syncInput) {
      els.inputTarifaDia.value = state.data.tarifaDia
    }
    const resumen = getResumenSemanal()
    const maxIngreso = Math.max(1, ...resumen.map((s) => s.ingresos))

    els.resumenBars.innerHTML = resumen
      .map((s) => {
        const pct = maxIngreso > 0 ? Math.min(100, Math.round((s.ingresos / maxIngreso) * 100)) : 0
        const label = `Semana ${s.semana} (${s.trabajados}d trab. / ${s.descanso}d desc.)`
        const subtexto = `${fmtMoney(s.ingresos)} · ${fmtKm(s.km)} km`
        return `
          <div class="progress-item">
            <div class="progress-meta">
              <span class="progress-label">${escapeHtml(label)}</span>
              <span class="progress-subtexto">${escapeHtml(subtexto)}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${pct}%"></div>
            </div>
          </div>`
      })
      .join('')

    els.tbodyResumen.innerHTML = resumen
      .map(
        (s) => `
          <tr>
            <td class="cell-pad-lg">Semana ${escapeHtml(s.semana)}</td>
            <td class="cell-pad-lg cell-center">${escapeHtml(s.trabajados)}</td>
            <td class="cell-pad-lg cell-center">${escapeHtml(s.descanso)}</td>
            <td class="cell-pad-lg cell-right font-mono">${fmtMoney(s.ingresos)}</td>
            <td class="cell-pad-lg cell-right font-mono">${fmtKm(s.km)} km</td>
          </tr>`
      )
      .join('')
  }

  function renderActiveTab() {
    renderTabs()
    if (state.tab === 'mantenimiento') {
      renderMantenimientoParams()
      renderMantenimientoTabla()
    } else if (state.tab === 'diario') {
      renderDiario()
    } else if (state.tab === 'resumen') {
      renderResumen()
    }
  }

  // ================= MODAL =================
  function setModalError(msg) {
    if (msg) {
      els.modalErrorText.textContent = msg
      els.modalError.classList.remove('hidden')
    } else {
      els.modalErrorText.textContent = ''
      els.modalError.classList.add('hidden')
    }
  }

  function openModal(item = null) {
    state.editingId = item ? item.id : null
    setModalError('')

    const ivaPct = Math.round((Number(state.data.iva) || 0) * 100)
    els.labelConIva.textContent = `¿Con IVA? (${ivaPct}%)`

    if (item) {
      els.modalTitle.textContent = 'Editar Mantenimiento'
      els.btnModalSaveLabel.textContent = 'Guardar cambios'
      els.fieldComponente.value = item.componente ?? ''
      els.fieldFecha.value = item.fechaUltCambio ?? ''
      els.fieldKmUlt.value = item.kmUltCambio ?? ''
      els.fieldIntervalo.value = item.intervaloKm ?? ''
      els.fieldSubtotal.value =
        item.subtotal !== null && item.subtotal !== undefined ? item.subtotal : ''
      els.fieldConIva.checked = Boolean(item.conIva)
      els.fieldDestacado.checked = Boolean(item.destacado)
      els.fieldNotas.value = item.notas ?? ''
    } else {
      els.modalTitle.textContent = 'Nuevo Mantenimiento'
      els.btnModalSaveLabel.textContent = 'Crear registro'
      els.fieldComponente.value = ''
      els.fieldFecha.value = new Date().toISOString().slice(0, 10)
      els.fieldKmUlt.value = getKmActual()
      els.fieldIntervalo.value = 5000
      els.fieldSubtotal.value = ''
      els.fieldConIva.checked = true
      els.fieldDestacado.checked = false
      els.fieldNotas.value = ''
    }

    els.modalOverlay.classList.remove('hidden')
    els.fieldComponente.focus()
  }

  function closeModal() {
    els.modalOverlay.classList.add('hidden')
    setModalError('')
  }

  function handleModalSubmit(e) {
    e.preventDefault()
    const componente = els.fieldComponente.value.trim()
    const kmUltVal = els.fieldKmUlt.value
    const intervaloVal = els.fieldIntervalo.value
    const subtotalVal = els.fieldSubtotal.value

    if (!componente) {
      setModalError('El nombre del componente o servicio es obligatorio.')
      return
    }
    if (kmUltVal === '' || Number(kmUltVal) < 0) {
      setModalError('Ingresa un kilometraje válido.')
      return
    }
    if (subtotalVal !== '' && Number(subtotalVal) < 0) {
      setModalError('El subtotal no puede ser negativo.')
      return
    }

    const isEditing = state.editingId !== null
    const existing = isEditing
      ? state.data.mantenimiento.find((m) => String(m.id) === String(state.editingId))
      : null

    const item = {
      ...(existing || {}),
      id: existing ? existing.id : Date.now(),
      componente,
      intervaloKm: intervaloVal === '' ? null : Number(intervaloVal),
      fechaUltCambio: els.fieldFecha.value,
      kmUltCambio: Number(kmUltVal),
      subtotal: subtotalVal === '' ? null : Number(subtotalVal),
      conIva: els.fieldConIva.checked,
      notas: els.fieldNotas.value.trim(),
      destacado: els.fieldDestacado.checked,
    }

    const existe = state.data.mantenimiento.some((m) => String(m.id) === String(item.id))
    state.data.mantenimiento = existe
      ? state.data.mantenimiento.map((m) => (String(m.id) === String(item.id) ? item : m))
      : [...state.data.mantenimiento, item]

    guardarEstado()
    closeModal()
    renderMantenimientoParams({ syncInputs: false })
    renderMantenimientoTabla()
    showToast(isEditing ? 'Registro actualizado.' : 'Mantenimiento agregado.')
  }

  // ================= ACCIONES =================
  async function handleExportarExcel() {
    try {
      await exportarExcelBonito({
        data: state.data,
        kmActual: getKmActual(),
        totalKmRecorridos: getTotalKmRecorridos(),
      })
      showToast('Excel (.xlsx) descargado con formato.')
    } catch (err) {
      console.error('Error exportando Excel:', err)
      alert(err.message || 'No se pudo generar el archivo Excel.')
    }
  }

  function descargarJson(nombreArchivo) {
    const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = nombreArchivo
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleExportarJson() {
    descargarJson(`bt50-${VEHICULO.placa.toLowerCase()}-respaldo.json`)
    showToast('Respaldo JSON descargado.')
  }

  function handleImportarJson(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result)
        if (!Array.isArray(parsed.mantenimiento) || !Array.isArray(parsed.diario)) {
          throw new Error('Inválido')
        }
        state.data = parsed
        guardarEstado()
        renderActiveTab()
        showToast('Respaldo importado.')
      } catch {
        alert('Archivo JSON no válido')
      } finally {
        e.target.value = ''
      }
    }
    reader.readAsText(file)
  }

  function handleReset() {
    const confirmar = window.prompt(
      'Esto borrará tus cambios y volverá a los 12 registros iniciales.\n\nEscribe RESTABLECER para continuar (se descargará un respaldo automático antes):'
    )
    if (confirmar !== 'RESTABLECER') return

    descargarJson(`bt50-${VEHICULO.placa.toLowerCase()}-respaldo-previo.json`)
    state.data = crearDatosIniciales()
    guardarEstado()
    renderActiveTab()
    showToast('Respaldo descargado y tabla restablecida.')
  }

  // ================= EVENTOS =================
  function bindEvents() {
    els.btnExportExcel.addEventListener('click', handleExportarExcel)
    els.btnExportJson.addEventListener('click', handleExportarJson)
    els.inputImportJson.addEventListener('change', handleImportarJson)
    els.btnReset.addEventListener('click', handleReset)

    els.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tab = btn.dataset.tab
        renderActiveTab()
      })
    })

    els.inputBusqueda.addEventListener('input', (e) => {
      state.busqueda = e.target.value
      renderMantenimientoTabla()
    })

    els.selectFiltroEstado.addEventListener('change', (e) => {
      state.filtroEstado = e.target.value
      renderMantenimientoTabla()
    })

    els.btnNuevoCambio.addEventListener('click', () => openModal(null))

    els.inputAvisoKm.addEventListener('input', (e) => {
      state.data.avisoKm = Number(e.target.value) || 0
      guardarEstado()
      renderMantenimientoTabla()
    })

    els.inputIvaPct.addEventListener('input', (e) => {
      state.data.iva = (Number(e.target.value) || 0) / 100
      guardarEstado()
      renderMantenimientoTabla()
    })

    // Delegación para editar / eliminar filas de mantenimiento
    els.tbodyMantenimiento.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]')
      if (!btn) return
      const { action, id } = btn.dataset
      const item = state.data.mantenimiento.find((m) => String(m.id) === String(id))
      if (!item) return

      if (action === 'edit') {
        openModal(item)
      } else if (action === 'delete') {
        if (!window.confirm(`¿Eliminar "${item.componente}"?`)) return
        state.data.mantenimiento = state.data.mantenimiento.filter(
          (m) => String(m.id) !== String(id)
        )
        guardarEstado()
        renderMantenimientoParams({ syncInputs: false })
        renderMantenimientoTabla()
        showToast('Registro eliminado.')
      }
    })

    // Delegación para cambios en Registro Diario (sin perder foco al escribir)
    const onDiarioChange = (e) => {
      const target = e.target
      const { id, field } = target.dataset
      if (!id || !field) return

      const val = target.value
      const row = state.data.diario.find((r) => r.id === id)
      if (!row) return

      row[field] = val
      guardarEstado()

      const tr = target.closest('tr')
      if (!tr) return
      if (field === 'estado') {
        const ingresoCell = tr.querySelector('[data-cell="ingreso"]')
        if (ingresoCell) {
          ingresoCell.textContent = fmtMoney(row.estado === 'Trabajado' ? state.data.tarifaDia : 0)
        }
      } else if (field === 'kmInicial' || field === 'kmFinal') {
        const recCell = tr.querySelector('[data-cell="recorridos"]')
        if (recCell) {
          const rec =
            row.kmInicial !== '' && row.kmFinal !== ''
              ? Number(row.kmFinal) - Number(row.kmInicial)
              : ''
          recCell.textContent = rec !== '' ? `${fmtKm(rec)} km` : ''
        }
      }
    }
    els.tbodyDiario.addEventListener('input', onDiarioChange)
    els.tbodyDiario.addEventListener('change', onDiarioChange)

    // Tarifa por día en Resumen Semanal (sin perder foco al escribir)
    els.inputTarifaDia.addEventListener('input', (e) => {
      state.data.tarifaDia = Number(e.target.value) || 0
      guardarEstado()
      renderResumen({ syncInput: false })
    })

    // Modal
    els.btnModalClose.addEventListener('click', closeModal)
    els.btnModalCancel.addEventListener('click', closeModal)
    els.formMantenimiento.addEventListener('submit', handleModalSubmit)

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.modalOverlay.classList.contains('hidden')) {
        closeModal()
      }
    })
  }

  // ================= INICIALIZACIÓN =================
  renderHeader()
  bindEvents()
  renderActiveTab()
})()
