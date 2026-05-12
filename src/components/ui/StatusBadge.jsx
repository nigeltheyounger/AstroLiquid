import { Icon } from './Icon'

const styles = {
  pending: ['bg-[#fef3c7]', 'text-[#92400e]', 'schedule', 0],
  confirmed: ['bg-[#dbeafe]', 'text-[#1e40af]', 'task_alt', 0],
  delivered: ['bg-[#dcfce7]', 'text-[#166534]', 'check_circle', 1],
  cancelled: ['bg-[#fee2e2]', 'text-[#991b1b]', 'cancel', 0],
}

export function StatusBadge({ status = 'pending' }) {
  const [bg, text, icon, fill] = styles[status] ?? styles.pending
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-[10px] py-[3px] font-body text-[11px] font-medium uppercase tracking-[0.05em] transition-opacity duration-300 ${bg} ${text}`}>
      <Icon name={icon} size={14} fill={fill} />
      {status}
    </span>
  )
}
