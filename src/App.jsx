import { useEffect, useMemo, useState } from 'react'
import {
  Download,
  Upload,
  Plus,
  Pencil,
  Trash2,
  Wrench,
  Calendar,
  BarChart3,
  Search,
  FileSpreadsheet,
  RotateCcw,
  CheckCircle2,
  Gauge,
} from 'lucide-react'
import { VEHICULO, MANTENIMIENTO_INICIAL } from './data/seedData'
import {
  calcularFilaMantenimiento,
  calcularTotalesMantenimiento,
  fmtKm,
  fmtMoney,
  fmtFecha,
} from './utils/calculations'
import { exportarExcelBonito } from './utils/exportExcel'
import BarraProgreso from './components/BarraProgreso'
import MantenimientoModal from './components/MantenimientoModal'

const STORAGE_KEY = 'bt50_vite_react_2027_excel_v4'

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

const ESTADO_STYLE = {
  ok: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  warn: 'bg-amber-100 text-amber-800 border-amber-300',
  danger: 'bg-red-100 text-red-800 border-red-300',
  info: 'bg-sky-100 text-sky-800 border-sky-300',
  neutral: 'bg-slate-200 text-slate-700 border-slate-300',
}

export default function App() {
  const [tab, setTab] = useState('mantenimiento')
  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('TODOS')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2800)
  }

  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) return JSON.parse(saved)
    } catch (err) {
      console.error('Error leyendo localStorage:', err)
    }
    return {
      iva: VEHICULO.ivaDefault,
      avisoKm: VEHICULO.avisoKmDefault,
      tarifaDia: VEHICULO.tarifaDiaDefault,
      mantenimiento: MANTENIMIENTO_INICIAL,
      diario: crearEnero2027(VEHICULO.kmBase),
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const kmActual = useMemo(() => {
    let maxKm = VEHICULO.kmBase
    for (const r of data.diario) {
      if (Number(r.kmInicial) > maxKm) maxKm = Number(r.kmInicial)
      if (Number(r.kmFinal) > maxKm) maxKm = Number(r.kmFinal)
    }
    for (const m of data.mantenimiento) {
      if (Number(m.kmUltCambio) > maxKm) maxKm = Number(m.kmUltCambio)
    }
    return maxKm
  }, [data])

  const totalKmRecorridos = useMemo(() => {
    return data.diario.reduce((sum, r) => {
      if (r.kmInicial !== '' && r.kmFinal !== '') {
        return sum + Math.max(0, Number(r.kmFinal) - Number(r.kmInicial))
      }
      return sum
    }, 0)
  }, [data.diario])

  const mantenimientoCalculado = useMemo(
    () =>
      data.mantenimiento.map((m) => ({
        ...m,
        calc: calcularFilaMantenimiento(m, kmActual, data.avisoKm, data.iva),
      })),
    [data.mantenimiento, kmActual, data.avisoKm, data.iva]
  )

  const totales = useMemo(
    () => calcularTotalesMantenimiento(data.mantenimiento, data.iva),
    [data.mantenimiento, data.iva]
  )

  const filasFiltradas = useMemo(() => {
    const q = busqueda.toLowerCase()
    return mantenimientoCalculado.filter((m) => {
      const matchTexto =
        m.componente.toLowerCase().includes(q) || (m.notas || '').toLowerCase().includes(q)
      const matchEstado = filtroEstado === 'TODOS' || m.calc.estado === filtroEstado
      return matchTexto && matchEstado
    })
  }, [mantenimientoCalculado, busqueda, filtroEstado])

  const resumenSemanal = useMemo(() => {
    const map = new Map()
    for (const r of data.diario) {
      const cur = map.get(r.semana) || {
        semana: r.semana,
        trabajados: 0,
        descanso: 0,
        ingresos: 0,
        km: 0,
      }
      if (r.estado === 'Trabajado') {
        cur.trabajados += 1
        cur.ingresos += Number(data.tarifaDia) || 0
      } else {
        cur.descanso += 1
      }
      if (r.kmInicial !== '' && r.kmFinal !== '') {
        cur.km += Math.max(0, Number(r.kmFinal) - Number(r.kmInicial))
      }
      map.set(r.semana, cur)
    }
    return [...map.values()].sort((a, b) => a.semana - b.semana)
  }, [data])

  const maxIngresoSemana = useMemo(
    () => Math.max(1, ...resumenSemanal.map((s) => s.ingresos)),
    [resumenSemanal]
  )

  const ivaPct = Math.round((Number(data.iva) || 0) * 100)

  const guardarRegistro = (item) => {
    setData((prev) => {
      const existe = prev.mantenimiento.some((m) => m.id === item.id)
      const lista = existe
        ? prev.mantenimiento.map((m) => (m.id === item.id ? item : m))
        : [...prev.mantenimiento, item]
      return { ...prev, mantenimiento: lista }
    })
    setModalOpen(false)
    showToast(editingItem ? 'Registro actualizado.' : 'Mantenimiento agregado.')
  }

  const eliminarFila = (item) => {
    if (!window.confirm(`¿Eliminar "${item.componente}"?`)) return
    setData((prev) => ({
      ...prev,
      mantenimiento: prev.mantenimiento.filter((m) => m.id !== item.id),
    }))
    showToast('Registro eliminado.')
  }

  const updateDiario = (id, key, val) => {
    setData((prev) => ({
      ...prev,
      diario: prev.diario.map((r) => (r.id === id ? { ...r, [key]: val } : r)),
    }))
  }

  const handleExportarExcel = async () => {
    await exportarExcelBonito({ data, kmActual, totalKmRecorridos })
    showToast('Excel (.xlsx) descargado con formato.')
  }

  const exportarJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `bt50-${VEHICULO.placa.toLowerCase()}-respaldo.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast('Respaldo JSON descargado.')
  }

  const importarJson = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result)
        if (!Array.isArray(parsed.mantenimiento) || !Array.isArray(parsed.diario)) {
          throw new Error('Inválido')
        }
        setData(parsed)
        showToast('Respaldo importado.')
      } catch {
        alert('Archivo JSON no válido')
      }
    }
    reader.readAsText(file)
  }

  const restablecerInicial = () => {
    const confirmar = window.prompt(
      'Esto borrará tus cambios y volverá a los 12 registros iniciales.\n\nEscribe RESTABLECER para continuar (se descargará un respaldo automático antes):'
    )
    if (confirmar !== 'RESTABLECER') return

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `bt50-${VEHICULO.placa.toLowerCase()}-respaldo-previo.json`
    a.click()
    URL.revokeObjectURL(url)

    setData({
      iva: VEHICULO.ivaDefault,
      avisoKm: VEHICULO.avisoKmDefault,
      tarifaDia: VEHICULO.tarifaDiaDefault,
      mantenimiento: MANTENIMIENTO_INICIAL,
      diario: crearEnero2027(VEHICULO.kmBase),
    })
    showToast('Respaldo descargado y tabla restablecida.')
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white font-semibold text-sm shadow-xl">
          <CheckCircle2 className="w-4 h-4" />
          {toast}
        </div>
      )}

      <div className="max-w-[1440px] mx-auto p-4 md:p-6 space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#1e3a8a] text-white flex items-center justify-center">
              <Gauge className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#1e3a8a]">
                {VEHICULO.taller} · Placa {VEHICULO.placa}
              </div>
              <h1 className="text-lg md:text-xl font-bold text-slate-900">{VEHICULO.modelo}</h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportarExcel}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-sm font-medium"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" /> Excel
            </button>
            <button
              onClick={exportarJson}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-sm font-medium"
            >
              <Download className="w-4 h-4 text-blue-700" /> JSON
            </button>
            <label className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-sm font-medium cursor-pointer">
              <Upload className="w-4 h-4 text-amber-700" /> Importar
              <input type="file" accept="application/json" onChange={importarJson} className="hidden" />
            </label>
            <button
              onClick={restablecerInicial}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-red-50 border border-slate-300 text-slate-700 hover:text-red-700 text-sm font-medium"
              title="Descarga respaldo y restablece"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav className="flex gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
            {[
              { id: 'mantenimiento', label: 'Mantenimiento', icon: Wrench },
              { id: 'diario', label: 'Registro Diario', icon: Calendar },
              { id: 'resumen', label: 'Resumen Semanal', icon: BarChart3 },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  tab === id
                    ? 'bg-[#1e3a8a] text-white shadow'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </nav>

          {tab === 'mantenimiento' && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  placeholder="Buscar componente o nota..."
                  className="bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm w-60 focus:border-[#1e3a8a] focus:outline-none"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
              <select
                className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-[#1e3a8a] focus:outline-none"
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="TODOS">Todos los estados</option>
                <option value="VENCIDO">Vencidos</option>
                <option value="PRÓXIMO">Próximos</option>
                <option value="AL DÍA">Al día</option>
                <option value="REGISTRADO">Registrados</option>
              </select>
              <button
                onClick={() => {
                  setEditingItem(null)
                  setModalOpen(true)
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#1e40af] text-white font-semibold text-sm shadow-sm"
              >
                <Plus className="w-4 h-4" /> Nuevo cambio
              </button>
            </div>
          )}
        </div>

        {tab === 'mantenimiento' && (
          <section className="space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-12 border border-slate-300 rounded-xl overflow-hidden bg-white shadow-sm text-sm">
              <div className="md:col-span-2 px-3 py-2.5 bg-blue-50 font-medium text-slate-700 flex items-center justify-end border-r border-slate-300">
                Km Actual (Auto):
              </div>
              <div className="md:col-span-1 px-3 py-2.5 bg-slate-100 font-bold text-slate-900 flex items-center justify-center font-mono border-r border-slate-300">
                {fmtKm(kmActual)}
              </div>

              <div className="md:col-span-2 px-3 py-2.5 bg-blue-50 font-medium text-slate-700 flex items-center justify-end border-r border-slate-300">
                Total Km Recorridos:
              </div>
              <div className="md:col-span-1 px-3 py-2.5 bg-slate-100 font-bold text-slate-900 flex items-center justify-center font-mono border-r border-slate-300">
                {fmtKm(totalKmRecorridos)}
              </div>

              <div className="md:col-span-2 px-3 py-2.5 bg-blue-50 font-medium text-slate-700 flex items-center justify-end border-r border-slate-300">
                Aviso Previo (Km):
              </div>
              <div className="md:col-span-1 bg-[#f4b084] flex items-center justify-center border-r border-slate-300">
                <input
                  type="number"
                  className="w-full h-full px-2 py-2.5 bg-transparent text-center font-bold text-slate-900 font-mono focus:outline-none"
                  value={data.avisoKm}
                  onChange={(e) =>
                    setData((p) => ({ ...p, avisoKm: Number(e.target.value) || 0 }))
                  }
                />
              </div>
              <div className="md:col-span-1 px-2 py-1.5 bg-amber-50 text-[11px] leading-tight text-slate-600 italic flex items-center border-r border-slate-300">
                Ajusta el aviso NARANJA.
              </div>

              <div className="md:col-span-1 px-2 py-2.5 bg-blue-50 font-medium text-slate-700 flex items-center justify-end border-r border-slate-300">
                IVA (%):
              </div>
              <div className="md:col-span-1 bg-amber-50 flex items-center justify-center">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  className="w-12 py-2.5 bg-transparent text-right font-bold text-slate-900 font-mono focus:outline-none"
                  value={ivaPct}
                  onChange={(e) =>
                    setData((p) => ({ ...p, iva: (Number(e.target.value) || 0) / 100 }))
                  }
                />
                <span className="font-bold text-slate-900 pr-2">%</span>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-300 rounded-xl shadow-sm bg-white">
              <table className="w-full border-collapse text-xs md:text-[13px]">
                <thead>
                  <tr className="bg-[#234385] text-white text-center font-semibold">
                    <th className="p-2.5 border border-slate-400/50 min-w-[250px]">
                      Componente / Servicio
                    </th>
                    <th className="p-2.5 border border-slate-400/50 whitespace-nowrap">
                      Intervalo (Km)
                    </th>
                    <th className="p-2.5 border border-slate-400/50 whitespace-nowrap">
                      Fecha Últ. Cambio
                    </th>
                    <th className="p-2.5 border border-slate-400/50 whitespace-nowrap">
                      Km Últ. Cambio
                    </th>
                    <th className="p-2.5 border border-slate-400/50 leading-tight">
                      Próximo Cambio
                      <br />
                      (Km)
                    </th>
                    <th className="p-2.5 border border-slate-400/50 whitespace-nowrap">
                      Km Restantes
                    </th>
                    <th className="p-2.5 border border-slate-400/50 whitespace-nowrap">
                      Estado / Alerta
                    </th>
                    <th className="p-2.5 border border-slate-400/50 whitespace-nowrap">
                      Subtotal ($)
                    </th>
                    <th className="p-2.5 border border-slate-400/50 whitespace-nowrap">
                      ¿Con IVA?
                    </th>
                    <th className="p-2.5 border border-slate-400/50 whitespace-nowrap">
                      IVA ($)
                    </th>
                    <th className="p-2.5 border border-slate-400/50 whitespace-nowrap">
                      Total ($)
                    </th>
                    <th className="p-2.5 border border-slate-400/50 min-w-[190px]">
                      Notas / Taller
                    </th>
                    <th className="p-2.5 border border-slate-400/50 whitespace-nowrap">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filasFiltradas.length === 0 ? (
                    <tr>
                      <td colSpan={13} className="p-6 text-center text-slate-500">
                        No hay registros que coincidan con tu búsqueda.
                      </td>
                    </tr>
                  ) : (
                    filasFiltradas.map((m) => (
                      <tr
                        key={m.id}
                        className={
                          m.destacado
                            ? 'bg-yellow-300 hover:bg-yellow-200 transition'
                            : 'hover:bg-blue-50/40 transition'
                        }
                      >
                        <td className="p-2.5 border border-slate-300 font-semibold text-slate-900">
                          {m.componente}
                        </td>
                        <td className="p-2.5 border border-slate-300 text-right font-mono text-slate-800">
                          {fmtKm(m.intervaloKm)}
                        </td>
                        <td
                          className={`p-2.5 border border-slate-300 text-center font-mono text-slate-800 whitespace-nowrap ${
                            m.destacado ? '' : 'bg-amber-50/60'
                          }`}
                        >
                          {fmtFecha(m.fechaUltCambio)}
                        </td>
                        <td
                          className={`p-2.5 border border-slate-300 text-right font-mono text-slate-800 ${
                            m.destacado ? '' : 'bg-amber-50/60'
                          }`}
                        >
                          {fmtKm(m.kmUltCambio)}
                        </td>
                        <td className="p-2.5 border border-slate-300 text-right font-mono text-slate-900">
                          {fmtKm(m.calc.proximoKm)}
                        </td>
                        <td className="p-2.5 border border-slate-300 text-right font-mono font-bold text-slate-900">
                          {fmtKm(m.calc.restantes)}
                        </td>
                        <td
                          className={`p-2 border border-slate-300 text-center font-bold text-[11px] whitespace-nowrap ${
                            m.destacado
                              ? 'bg-yellow-300 text-slate-900 border-yellow-400'
                              : ESTADO_STYLE[m.calc.tono]
                          }`}
                        >
                          {m.calc.estado}
                        </td>
                        <td className="p-2.5 border border-slate-300 text-right font-mono text-slate-800">
                          {fmtMoney(m.calc.subtotal)}
                        </td>
                        <td className="p-2.5 border border-slate-300 text-center font-semibold text-slate-800">
                          {m.conIva ? 'Sí' : 'No'}
                        </td>
                        <td className="p-2.5 border border-slate-300 text-right font-mono text-slate-800">
                          {fmtMoney(m.calc.iva)}
                        </td>
                        <td className="p-2.5 border border-slate-300 text-right font-mono font-bold text-slate-900">
                          {fmtMoney(m.calc.total)}
                        </td>
                        <td className="p-2.5 border border-slate-300 text-slate-700">
                          {m.notas || ''}
                        </td>
                        <td className="p-2 border border-slate-300 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => {
                                setEditingItem(m)
                                setModalOpen(true)
                              }}
                              className="p-1.5 rounded hover:bg-blue-100 text-blue-700"
                              title="Editar"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => eliminarFila(m)}
                              className="p-1.5 rounded hover:bg-red-100 text-red-700"
                              title="Eliminar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-200 font-bold text-slate-900">
                    <td colSpan={7} className="p-2.5 border border-slate-300 text-right">
                      TOTAL INVERTIDO EN MANTENIMIENTO ($)
                    </td>
                    <td className="p-2.5 border border-slate-300 text-right font-mono">
                      {fmtMoney(totales.subtotal)}
                    </td>
                    <td className="p-2.5 border border-slate-300 text-center">—</td>
                    <td className="p-2.5 border border-slate-300 text-right font-mono">
                      {fmtMoney(totales.iva)}
                    </td>
                    <td className="p-2.5 border border-slate-300 text-right font-mono">
                      {fmtMoney(totales.total)}
                    </td>
                    <td colSpan={2} className="p-2.5 border border-slate-300" />
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>
        )}

        {tab === 'diario' && (
          <div className="overflow-x-auto border border-slate-300 rounded-xl bg-white shadow-sm">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-[#234385] text-white">
                  <th className="p-3 border border-slate-400/50">Fecha</th>
                  <th className="p-3 border border-slate-400/50">Día</th>
                  <th className="p-3 border border-slate-400/50">Sem</th>
                  <th className="p-3 border border-slate-400/50">Estado</th>
                  <th className="p-3 border border-slate-400/50">Ingreso ($)</th>
                  <th className="p-3 border border-slate-400/50">Km Inicial</th>
                  <th className="p-3 border border-slate-400/50">Km Final</th>
                  <th className="p-3 border border-slate-400/50">Recorridos</th>
                </tr>
              </thead>
              <tbody>
                {data.diario.map((r) => {
                  const rec =
                    r.kmInicial !== '' && r.kmFinal !== ''
                      ? Number(r.kmFinal) - Number(r.kmInicial)
                      : ''
                  return (
                    <tr key={r.id} className="hover:bg-blue-50/40">
                      <td className="p-2 border border-slate-300 text-center font-mono">
                        {fmtFecha(r.fecha)}
                      </td>
                      <td className="p-2 border border-slate-300">{r.dia}</td>
                      <td className="p-2 border border-slate-300 text-center">{r.semana}</td>
                      <td className="p-2 border border-slate-300 text-center">
                        <select
                          className="border border-slate-300 rounded px-2 py-1 text-sm bg-white"
                          value={r.estado}
                          onChange={(e) => updateDiario(r.id, 'estado', e.target.value)}
                        >
                          <option value="Trabajado">Trabajado</option>
                          <option value="Descanso">Descanso</option>
                        </select>
                      </td>
                      <td className="p-2 border border-slate-300 text-right font-mono">
                        {fmtMoney(r.estado === 'Trabajado' ? data.tarifaDia : 0)}
                      </td>
                      <td className="p-2 border border-slate-300 text-center">
                        <input
                          type="number"
                          className="border border-slate-300 rounded px-2 py-1 w-28 text-right font-mono"
                          value={r.kmInicial}
                          onChange={(e) => updateDiario(r.id, 'kmInicial', e.target.value)}
                        />
                      </td>
                      <td className="p-2 border border-slate-300 text-center">
                        <input
                          type="number"
                          className="border border-slate-300 rounded px-2 py-1 w-28 text-right font-mono"
                          value={r.kmFinal}
                          onChange={(e) => updateDiario(r.id, 'kmFinal', e.target.value)}
                        />
                      </td>
                      <td className="p-2 border border-slate-300 text-right font-mono">
                        {rec !== '' ? `${fmtKm(rec)} km` : ''}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'resumen' && (
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="bg-slate-900 text-white rounded-xl p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Ingresos estimados por semana</h2>
                <label className="flex items-center gap-1.5 text-xs text-slate-300">
                  Tarifa $:
                  <input
                    type="number"
                    className="w-16 bg-slate-800 border border-slate-600 rounded px-2 py-1 text-white"
                    value={data.tarifaDia}
                    onChange={(e) =>
                      setData((p) => ({ ...p, tarifaDia: Number(e.target.value) || 0 }))
                    }
                  />
                </label>
              </div>
              {resumenSemanal.map((s) => (
                <BarraProgreso
                  key={s.semana}
                  label={`Semana ${s.semana} (${s.trabajados}d trab. / ${s.descanso}d desc.)`}
                  valor={s.ingresos}
                  max={maxIngresoSemana}
                  subtexto={`${fmtMoney(s.ingresos)} · ${fmtKm(s.km)} km`}
                />
              ))}
            </div>

            <div className="overflow-x-auto border border-slate-300 rounded-xl bg-white shadow-sm">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-[#234385] text-white">
                    <th className="p-3 border border-slate-400/50">Semana</th>
                    <th className="p-3 border border-slate-400/50">Trab.</th>
                    <th className="p-3 border border-slate-400/50">Desc.</th>
                    <th className="p-3 border border-slate-400/50">Ingresos</th>
                    <th className="p-3 border border-slate-400/50">Km</th>
                  </tr>
                </thead>
                <tbody>
                  {resumenSemanal.map((s) => (
                    <tr key={s.semana}>
                      <td className="p-3 border border-slate-300">Semana {s.semana}</td>
                      <td className="p-3 border border-slate-300 text-center">{s.trabajados}</td>
                      <td className="p-3 border border-slate-300 text-center">{s.descanso}</td>
                      <td className="p-3 border border-slate-300 text-right font-mono">
                        {fmtMoney(s.ingresos)}
                      </td>
                      <td className="p-3 border border-slate-300 text-right font-mono">
                        {fmtKm(s.km)} km
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <MantenimientoModal
        open={modalOpen}
        initialData={editingItem}
        kmActual={kmActual}
        ivaPct={ivaPct}
        onClose={() => setModalOpen(false)}
        onSave={guardarRegistro}
      />
    </div>
  )
}