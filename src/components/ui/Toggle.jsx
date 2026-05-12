export function Toggle({ checked, onChange, disabled = false }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={`relative h-[22px] w-10 rounded-full transition-colors duration-200 ${checked ? 'bg-tide-500' : 'bg-ink-100'} disabled:opacity-60`}
      aria-pressed={checked}
    >
      <span className={`absolute top-[3px] h-4 w-4 rounded-full bg-white transition-transform duration-200 ${checked ? 'translate-x-[21px]' : 'translate-x-[3px]'}`} />
    </button>
  )
}
