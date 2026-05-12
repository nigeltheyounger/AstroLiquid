export function Icon({ name, size = 22, fill = 0, weight = 300, className = '' }) {
  return (
    <span
      className={`material-symbols-rounded select-none ${className}`}
      style={{
        fontSize: size,
        fontVariationSettings: `'FILL' ${fill}, 'wght' ${weight}, 'GRAD' 0, 'opsz' ${size}`,
        lineHeight: 1,
        verticalAlign: 'middle',
      }}
      aria-hidden="true"
    >
      {name}
    </span>
  )
}
