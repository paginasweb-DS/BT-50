import ExcelJS from 'exceljs'
import { VEHICULO } from '../data/seedData'
import { calcularFilaMantenimiento, tieneSubtotal } from './calculations'

const colLetter = (n) => {
  let s = ''
  while (n > 0) {
    const r = (n - 1) % 26
    s = String.fromCharCode(65 + r) + s
    n = Math.floor((n - 1) / 26)
  }
  return s
}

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

export async function exportarExcelBonito({ data, kmActual, totalKmRecorridos }) {
  const wb = new ExcelJS.Workbook()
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

    // IVA y Total por fila (redondeo igual a tu hoja)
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
      cell.font = { name: 'Calibri', size: 10, bold: c === 1 || c === 6 || c === 11, color: { argb: 'FF0F172A' } }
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

  // Fila de totales (IVA sobre suma gravada para coincidir con $47,83 + $7,17 = $55,00)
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
  void colLetter
}