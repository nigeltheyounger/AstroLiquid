import { Button } from './Button'
import { Icon } from './Icon'
import { StatusBadge } from './StatusBadge'
import { money, timeAgo } from '../../utils/format'

const sizeIcons = { '5L': 'water_drop', '10L': 'opacity', '20L': 'local_drink', '30L': 'propane_tank' }

export function OrderCard({ order, role, compact = false, onStatusChange, isNew = false }) {
  const student = order.students
  const vendor = order.vendors
  const icon = sizeIcons[order.size_label] ?? 'water_drop'

  if (compact) {
    return (
      <div className={`mb-3 flex items-center justify-between rounded-lg bg-white p-4 shadow-card ${isNew ? 'order-new' : ''}`}>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <StatusBadge status={order.status} />
            <span className="font-body text-xs text-ink-300">{timeAgo(order.created_at)}</span>
          </div>
          <p className="mt-2 truncate font-display text-[15px] font-medium text-ink-950">{student?.name ?? order.size_label}</p>
        </div>
        <p className="font-display text-[15px] font-medium text-tide-500">{money(order.total_ksh ?? order.price_ksh * order.quantity)}</p>
      </div>
    )
  }

  if (role === 'student') {
    return (
      <div className="mb-3 rounded-lg bg-white p-4 shadow-card">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-tide-100 text-tide-400"><Icon name={icon} size={24} /></span>
            <p className="font-display text-[15px] font-medium text-ink-950">{order.size_label}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>
        <div className="mt-3 flex items-center justify-between font-body text-[13px] text-ink-300">
          <span>{order.size_litres} litres x {order.quantity}</span>
          <span className="font-display text-[15px] font-medium text-tide-500">{money(order.total_ksh ?? order.price_ksh * order.quantity)}</span>
        </div>
        <div className="mt-2 flex items-center justify-between font-body text-xs text-ink-300">
          <span>{vendor?.name ?? 'AquaFill vendor'}</span>
          <span>{timeAgo(order.created_at)}</span>
        </div>
      </div>
    )
  }

  const canConfirm = order.status === 'pending'
  const canDeliver = order.status === 'confirmed'
  const canCancel = order.status === 'pending' || order.status === 'confirmed'

  return (
    <div className={`mb-3 rounded-lg bg-white p-5 shadow-card ${isNew ? 'order-new' : ''}`}>
      <div className="flex items-center justify-between">
        <StatusBadge status={order.status} />
        <span className="font-body text-xs text-ink-300">{timeAgo(order.created_at)}</span>
      </div>
      <p className="mt-4 font-display text-[15px] font-medium text-ink-950">{student?.name ?? 'Student'}</p>
      <p className="mt-1 font-body text-[13px] text-ink-300">{student?.room_number ?? 'Room'} · {student?.phone ?? 'Phone unavailable'}</p>
      <div className="mt-4 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-md bg-tide-100 text-tide-400"><Icon name={icon} size={24} /></span>
        <p className="font-display text-[15px] font-medium text-ink-950">
          {order.size_label} x {order.quantity} = <span className="text-tide-500">{money(order.total_ksh ?? order.price_ksh * order.quantity)}</span>
        </p>
      </div>
      {order.delivery_notes ? <p className="mt-4 border-l-2 border-tide-100 pl-3 font-body text-[13px] text-ink-300">{order.delivery_notes}</p> : null}
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        {canConfirm ? <Button variant="ghost" size="sm" iconName="task_alt" onClick={() => onStatusChange?.(order.id, 'confirmed')}>Confirm</Button> : null}
        {canDeliver ? <Button size="sm" iconName="check_circle" onClick={() => onStatusChange?.(order.id, 'delivered')}>Delivered</Button> : null}
        {canCancel ? <Button variant="text" size="sm" iconName="cancel" onClick={() => onStatusChange?.(order.id, 'cancelled')}>Cancel</Button> : null}
      </div>
    </div>
  )
}
