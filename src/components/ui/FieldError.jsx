import { Icon } from './Icon'

export function FieldError({ children }) {
  if (!children) return null
  return (
    <p className="mt-2 flex items-center gap-1 text-[13px] text-[#b91c1c]">
      <Icon name="warning" size={16} />
      {children}
    </p>
  )
}
