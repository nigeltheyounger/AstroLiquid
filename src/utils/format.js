export function money(value) {
  return `KSh ${Number(value ?? 0).toLocaleString('en-KE')}`
}

export function timeAgo(date) {
  if (!date) return ''
  const seconds = Math.max(1, Math.floor((Date.now() - new Date(date).getTime()) / 1000))
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export function todayLabel() {
  return new Intl.DateTimeFormat('en-KE', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
}

export function phoneFromUser(user) {
  return user?.phone || user?.email?.split('@')[0] || ''
}

export function with254(value) {
  const digits = value.replace(/\D/g, '')
  if (digits.startsWith('254')) return `+${digits}`
  if (digits.startsWith('0')) return `+254${digits.slice(1)}`
  return `+254${digits}`
}
