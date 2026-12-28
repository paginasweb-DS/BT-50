import { useEffect, useState } from 'react'
import { X, Save, AlertCircle } from 'lucide-react'

const EMPTY_FORM = {
  componente: '',
  intervaloKm: 5000,
  fechaUltCambio: new Date().toISOString().slice(0, 10),
  kmUltCambio: '',
  subtotal: '',
  conIva: true,
  notas: '',
  destacado: false,
}

export default function MantenimientoModal({
  open,
  initialData,
  kmActual,
  ivaPct,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    if (initialData) {
      setForm({
        ...initialData,
        intervaloKm: initialData.intervaloKm ?? '',
        kmUltCambio: initialData.kmUltCambio ?? '',
        subtotal:
          initialData.subtotal !== null && initialData.subtotal !== undefined
            ? initialData.subtotal
            : '',
        notas: initialData.notas ?? '',
        destacado: Boolean(initialData.destacado),
      })
    } else {
      setForm({ ...EMPTY_FORM, kmUltCambio: kmActual })
    }
  }, [open, initialData, kmActual])

  if (!open) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.componente.trim()) {
      setError('El nombre del componente o servicio es obligatorio.')
      return
    }
    if (form.kmUltCambio === '' || Number(form.kmUltCambio) < 0) {
      setError('Ingresa un kilometraje válido.')
      return
    }
    if (form.subtotal !== '' && Number(form.subtotal) < 0) {
      setError('El subtotal no puede ser negativo.')
      return
    }

    onSave({
      ...form,
      id: initialData?.id ?? Date.now(),
      componente: form.componente.trim(),
      intervaloKm: form.intervaloKm === '' ? null : Number(form.intervaloKm),
      kmUltCambio: Number(form.kmUltCambio),
      subtotal: form.subtotal === '' ? null : Number(form.subtotal),
      notas: form.notas.trim(),
      destacado: Boolean(form.destacado),
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-white">
              {initialData ? 'Editar Mantenimiento' : 'Nuevo Mantenimiento'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Deja Subtotal vacío si no deseas registrar monto en esta fila.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Componente / Servicio *
            </label>
            <input
              type="text"
              placeholder="Ej: Aceite de motor (20W50) y filtro de aceite"
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
              value={form.componente}
              onChange={(e) => setForm({ ...form, componente: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Fecha Últ. Cambio
              </label>
              <input
                type="date"
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                value={form.fechaUltCambio}
                onChange={(e) => setForm({ ...form, fechaUltCambio: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Km Últ. Cambio *
              </label>
              <input
                type="number"
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                value={form.kmUltCambio}
                onChange={(e) => setForm({ ...form, kmUltCambio: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Intervalo (Km)
              </label>
              <input
                type="number"
                placeholder="Vacío = sin alerta"
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                value={form.intervaloKm}
                onChange={(e) => setForm({ ...form, intervaloKm: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Subtotal ($)
              </label>
              <input
                type="number"
                step="0.01"
                placeholder="Opcional"
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                value={form.subtotal}
                onChange={(e) => setForm({ ...form, subtotal: e.target.value })}
              />
            </div>

            <div className="flex flex-col justify-end gap-2 pb-1">
              <label className="flex items-center gap-2 cursor-pointer select-none text-sm text-slate-200">
                <input
                  type="checkbox"
                  className="w-4 h-4 accent-amber-400 rounded"
                  checked={Boolean(form.conIva)}
                  onChange={(e) => setForm({ ...form, conIva: e.target.checked })}
                />
                <span>¿Con IVA? ({ivaPct}%)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-yellow-300">
                <input
                  type="checkbox"
                  className="w-4 h-4 accent-yellow-300 rounded"
                  checked={Boolean(form.destacado)}
                  onChange={(e) => setForm({ ...form, destacado: e.target.checked })}
                />
                <span>Resaltar fila en amarillo</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Notas / Taller
            </label>
            <textarea
              rows={2}
              placeholder="Escribe tus notas aquí..."
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm text-white focus:border-amber-400 focus:outline-none resize-none"
              value={form.notas}
              onChange={(e) => setForm({ ...form, notas: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold transition"
            >
              <Save className="w-4 h-4" />
              {initialData ? 'Guardar cambios' : 'Crear registro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}