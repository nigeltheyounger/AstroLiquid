import { Icon } from './Icon'
import { money } from '../../utils/format'

export function BottleCard({ size, litres, priceKsh, iconName, selected, unavailable, onClick }) {
  return (
    <button
      type="button"
      disabled={unavailable}
      onClick={onClick}
      className={`min-h-[168px] rounded-lg border bg-white p-4 text-left transition-colors duration-150 ease-in ${selected ? 'border-2 border-ink-950 shadow-raise' : 'border-ink-100'} ${unavailable ? 'bg-ink-50 text-ink-300' : 'hover:border-tide-400'}`}
    >
      <span className={`flex h-12 w-12 items-center justify-center rounded-md ${selected ? 'bg-ink-950' : 'bg-tide-50'} ${unavailable ? 'text-ink-300' : selected ? 'text-white' : 'text-tide-400'}`}>
        <Icon name={iconName} size={26} />
      </span>
      <span className={`mt-3 block font-display text-xl font-semibold ${unavailable ? 'text-ink-300' : 'text-ink-950'}`}>{size}</span>
      <span className="block font-body text-xs text-ink-300">{litres} litres</span>
      <span className={`mt-3 inline-flex rounded-full px-3 py-1 font-display text-[15px] font-medium ${unavailable ? 'bg-ink-100 text-ink-300' : selected ? 'bg-tide-100 text-tide-700' : 'bg-tide-50 text-tide-500'}`}>
        {unavailable ? 'Unavailable' : money(priceKsh)}
      </span>
    </button>
  )
}
