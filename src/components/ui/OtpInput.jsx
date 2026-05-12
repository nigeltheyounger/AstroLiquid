import { useRef } from 'react'

export function OtpInput({ value, onChange }) {
  const refs = useRef([])
  const digits = value.padEnd(6, ' ').slice(0, 6).split('')

  const setDigit = (index, char) => {
    const next = digits.map(d => (d === ' ' ? '' : d))
    next[index] = char.replace(/\D/g, '').slice(-1)
    onChange(next.join('').slice(0, 6))
    if (char && index < 5) refs.current[index + 1]?.focus()
  }

  return (
    <div className="flex justify-center gap-2">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={el => { refs.current[index] = el }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit.trim()}
          onChange={e => setDigit(index, e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Backspace' && !digit.trim() && index > 0) refs.current[index - 1]?.focus()
          }}
          onPaste={e => {
            e.preventDefault()
            const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
            onChange(pasted)
            refs.current[Math.min(pasted.length, 5)]?.focus()
          }}
          className="h-[52px] w-11 rounded-md border border-ink-100 bg-white text-center font-mono text-xl text-ink-700 outline-none transition-colors duration-150 focus:border-tide-400 focus:shadow-focus"
        />
      ))}
    </div>
  )
}
