export default function BarraProgreso({ label, valor, max, subtexto }) {
  const pct = max > 0 ? Math.min(100, Math.round((valor / max) * 100)) : 0

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs text-slate-300">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-slate-400">{subtexto}</span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-amber-400 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}