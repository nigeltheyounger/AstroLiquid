import { Icon } from './Icon'

const variants = {
  primary: 'bg-tide-500 text-white hover:bg-tide-700 border border-tide-500',
  ghost: 'bg-white text-tide-500 hover:bg-tide-50 border border-tide-200',
  danger: 'bg-white text-red-700 hover:bg-red-50 border border-red-200',
  text: 'bg-transparent text-ink-300 hover:text-ink-700 border border-transparent',
}

const sizes = {
  sm: 'h-9 px-3 text-[13px]',
  md: 'h-11 px-4 text-[14px]',
}

export function Button({ variant = 'primary', size = 'md', loading = false, iconName, iconPosition = 'left', disabled, children, className = '', ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-md font-display font-medium transition-colors duration-150 ease-in disabled:border-ink-100 disabled:bg-ink-100 disabled:text-ink-300 ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-transparent border-t-current" />
      ) : (
        <>
          {iconName && iconPosition === 'left' ? <Icon name={iconName} size={18} fill={iconName === 'check_circle' ? 1 : 0} /> : null}
          {children}
          {iconName && iconPosition === 'right' ? <Icon name={iconName} size={18} /> : null}
        </>
      )}
    </button>
  )
}
