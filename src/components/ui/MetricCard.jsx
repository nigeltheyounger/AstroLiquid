import { Icon } from './Icon'

export function MetricCard({ label, value, iconName, accent = false }) {
  return (
    <div className="relative overflow-hidden rounded-lg bg-white p-5 shadow-card">
      <p className="font-body text-xs font-medium uppercase tracking-[0.05em] text-ink-300">{label}</p>
      <p className={`mt-3 font-display text-[32px] font-semibold leading-none ${accent ? 'text-tide-500' : 'text-ink-950'}`}>{value}</p>
      <Icon name={iconName} size={20} className="absolute bottom-4 right-4 text-ink-100" />
    </div>
  )
}
