import { Icon } from './Icon'

export function StepIndicator({ steps, current }) {
  return (
    <div className="mb-8 grid grid-cols-3 gap-0">
      {steps.map((step, index) => {
        const done = index < current
        const active = index === current
        return (
          <div key={step} className="relative flex flex-col items-center gap-2">
            {index > 0 ? <span className="absolute right-1/2 top-[5px] h-px w-full bg-ink-100" /> : null}
            <span className={`relative z-10 flex h-[10px] w-[10px] items-center justify-center rounded-full ${active ? 'bg-tide-500' : done ? 'bg-tide-100' : 'border border-tide-200 bg-white'}`}>
              {done ? <Icon name="check" size={10} className="text-tide-500" /> : null}
            </span>
            <span className="font-body text-[11px] text-ink-300">{step}</span>
          </div>
        )
      })}
    </div>
  )
}
