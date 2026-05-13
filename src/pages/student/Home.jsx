import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { BottleCard } from '../../components/ui/BottleCard'
import { Button } from '../../components/ui/Button'
import { FieldError } from '../../components/ui/FieldError'
import { Icon } from '../../components/ui/Icon'
import { Spinner } from '../../components/ui/Spinner'
import { useStudent } from '../../context/StudentContext'
import { isDemoSession, saveDemoOrders } from '../../lib/demo'
import { money, timeAgo } from '../../utils/format'

const icons = { '5L': 'water_drop', '10L': 'opacity', '20L': 'local_drink', '30L': 'propane_tank' }

export default function Home() {
  const { student, vendor, prices, orders, loading, placeOrder } = useStudent()
  const [selected, setSelected] = useState(null)
  const [qty, setQty] = useState(1)
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [placed, setPlaced] = useState(null)
  const total = useMemo(() => selected ? Number(selected.price_ksh) * qty : 0, [selected, qty])
  const activeOrder = useMemo(() => orders.find(order => ['pending', 'confirmed'].includes(order.status)), [orders])
  const amountDue = useMemo(() => orders.filter(order => order.status !== 'delivered' && order.status !== 'cancelled').reduce((sum, order) => sum + Number(order.total_ksh ?? order.price_ksh * order.quantity), 0), [orders])
  const deliveredCount = orders.filter(order => order.status === 'delivered').length
  const notification = activeOrder
    ? activeOrder.status === 'confirmed'
      ? 'Your refill is on the way. Keep your phone nearby.'
      : 'Your order is waiting for vendor confirmation.'
    : deliveredCount
      ? 'Last refill delivered. You are all set.'
      : 'No active delivery yet. Place your first order.'

  function updateDemoStatus(status) {
    if (!activeOrder) return
    saveDemoOrders(orders.map(order => order.id === activeOrder.id ? { ...order, status, updated_at: new Date().toISOString() } : order))
    if (status === 'confirmed') toast.success('Your order has been confirmed')
    if (status === 'delivered') toast.success('Your water has been delivered')
  }

  if (loading) return <Spinner />
  if (!vendor) return <p className="rounded-lg bg-white p-6 text-center font-body text-sm text-ink-300 shadow-card">No active vendor is available right now.</p>
  if (placed) {
    return (
      <section className="space-y-4">
        <div className="rounded-xl bg-ink-950 p-6 text-white shadow-raise">
          <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#2dd4bf] text-ink-950"><Icon name="check_circle" size={36} fill={1} /></span>
          <h1 className="mt-5 font-display text-[28px] font-semibold leading-tight">Order locked in</h1>
          <p className="mt-2 font-body text-sm text-tide-100">The vendor will confirm it shortly. Amount due: {money(placed.total_ksh ?? placed.price_ksh * placed.quantity)}.</p>
          <p className="mt-5 rounded-md bg-white/10 px-3 py-2 font-mono text-[13px] text-tide-100">{placed.id}</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => setPlaced(null)} className="rounded-lg bg-white p-4 text-center font-body text-sm font-medium text-tide-500 shadow-card">Back to dashboard</button>
          <Link to="/student/orders" className="rounded-lg bg-white p-4 text-center font-body text-sm font-medium text-tide-500 shadow-card">View my orders</Link>
        </div>
      </section>
    )
  }

  async function submit() {
    if (!selected) return
    setBusy(true)
    setError('')
    try {
      const order = await placeOrder({
        student_id: student.id,
        vendor_id: vendor.id,
        bottle_price_id: selected.id,
        size_label: selected.size_label,
        size_litres: selected.size_litres,
        price_ksh: selected.price_ksh,
        quantity: qty,
        delivery_notes: notes,
      })
      setPlaced(order)
    } catch (err) {
      setError(err.message || 'Could not place order')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="space-y-5">
      <div className="overflow-hidden rounded-xl bg-ink-950 text-white shadow-raise">
        <div className="border-b border-white/10 bg-tide-500 px-5 py-3">
          <div className="flex items-center justify-between">
            <span className="font-body text-[11px] font-medium uppercase tracking-[0.08em] text-white">Refill command centre</span>
            <span className="rounded-full bg-white px-3 py-1 font-body text-[11px] font-medium text-tide-700">Room {student?.room_number}</span>
          </div>
        </div>
        <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-body text-xs text-tide-100">Hi {student?.name?.split(' ')[0] || 'there'},</p>
            <h1 className="mt-1 font-display text-[30px] font-semibold leading-tight">Water status at a glance</h1>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-tide-500"><Icon name="water_drop" size={28} /></span>
        </div>
        <div className="mt-6 grid grid-cols-2 divide-x divide-white/10 border-y border-white/10">
          <div className="py-4 pr-4">
            <p className="font-body text-[11px] font-medium uppercase tracking-[0.08em] text-tide-100">KSh due</p>
            <p className="mt-2 font-display text-[30px] font-semibold">{money(amountDue)}</p>
          </div>
          <div className="py-4 pl-4">
            <p className="font-body text-[11px] font-medium uppercase tracking-[0.08em] text-tide-100">Active order</p>
            <p className="mt-2 font-display text-[30px] font-semibold">{activeOrder ? activeOrder.status : 'Clear'}</p>
          </div>
        </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#2dd4bf] bg-white p-4 shadow-card">
        <div className="flex gap-3">
          <span className="mt-1 flex h-9 w-9 items-center justify-center rounded-md bg-[#ccfbf1] text-[#0f766e]"><Icon name="info" size={20} /></span>
          <div>
            <p className="font-display text-[15px] font-medium text-ink-950">Delivery update</p>
            <p className="mt-1 font-body text-sm text-ink-700">{notification}</p>
          </div>
        </div>
      </div>

      {activeOrder ? <DeliveryTracker order={activeOrder} /> : null}
      {isDemoSession() && activeOrder ? (
        <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-card">
          <p className="font-body text-[11px] font-medium uppercase tracking-[0.08em] text-ink-300">Presentation controls</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button variant="ghost" iconName="task_alt" disabled={activeOrder.status !== 'pending'} onClick={() => updateDemoStatus('confirmed')}>Vendor confirms</Button>
            <Button iconName="check_circle" disabled={activeOrder.status !== 'confirmed'} onClick={() => updateDemoStatus('delivered')}>Mark delivered</Button>
          </div>
        </div>
      ) : null}

      <div className="rounded-xl bg-white p-4 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2"><Icon name="storefront" size={18} className="text-tide-400" /><span className="font-display text-[15px] font-medium text-ink-950">{vendor.name}</span></div>
          <a href={`tel:${vendor.phone}`} className="text-tide-400"><Icon name="phone" size={20} /></a>
        </div>
        <div className="mt-2 flex items-center gap-2 font-body text-[13px] text-ink-300"><Icon name="location_on" size={16} /> {vendor.location}</div>
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className="font-body text-[11px] font-medium uppercase tracking-[0.08em] text-ink-300">Order refill</p>
          <h2 className="mt-1 font-display text-[22px] font-semibold text-ink-950">Choose your bottle</h2>
        </div>
        {orders[0] ? <Link to="/student/orders" className="font-body text-sm font-medium text-tide-500">History</Link> : null}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {prices.map(price => <BottleCard key={price.id} size={price.size_label} litres={price.size_litres} priceKsh={price.price_ksh} iconName={icons[price.size_label]} unavailable={!price.is_available} selected={selected?.id === price.id} onClick={() => setSelected(price)} />)}
      </div>
      <div className="rounded-xl bg-white p-4 shadow-card">
        <p className="font-body text-[11px] font-medium uppercase tracking-[0.08em] text-ink-300">Quantity</p>
        <div className="mt-4 flex items-center justify-center gap-5">
          <button disabled={qty === 1} onClick={() => setQty(q => Math.max(1, q - 1))} className="flex h-11 w-11 items-center justify-center rounded-md border border-ink-100 text-ink-700 disabled:text-ink-100"><Icon name="remove" size={20} /></button>
          <span className="min-w-16 text-center font-display text-[34px] font-semibold leading-none text-ink-950">{qty}</span>
          <button onClick={() => setQty(q => q + 1)} className="flex h-11 w-11 items-center justify-center rounded-md bg-ink-950 text-white"><Icon name="add" size={20} /></button>
        </div>
      </div>
      <label className="block rounded-xl bg-white p-4 font-body text-xs text-ink-300 shadow-card">Delivery note (optional)<input value={notes} onChange={e => setNotes(e.target.value)} className="mt-2 h-11 w-full rounded-md border border-ink-100 px-3 font-body text-sm text-ink-700 outline-none focus:border-tide-400 focus:shadow-focus" /></label>
      <FieldError>{error}</FieldError>
      {selected ? <div className="sticky bottom-[92px] -mx-4 mt-6 border-t border-ink-100 bg-white p-5 shadow-raise md:static md:mx-0 md:rounded-xl md:border md:border-ink-100">
        <div className="mb-3 flex items-center justify-between"><span className="font-body text-sm font-medium text-ink-700">{selected.size_label} x {qty}</span><span className="font-display text-[26px] font-semibold text-ink-950">{money(total)}</span></div>
        <Button loading={busy} disabled={!selected} onClick={submit} className="w-full md:w-40">Place order</Button>
      </div> : null}
    </section>
  )
}

function DeliveryTracker({ order }) {
  const steps = [
    ['pending', 'Placed', 'shopping_bag'],
    ['confirmed', 'On the way', 'task_alt'],
    ['delivered', 'Delivered', 'check_circle'],
  ]
  const activeIndex = order.status === 'pending' ? 0 : order.status === 'confirmed' ? 1 : 2
  const badge = {
    pending: 'bg-[#fef3c7] text-[#92400e]',
    confirmed: 'bg-[#dbeafe] text-[#1e40af]',
    delivered: 'bg-[#dcfce7] text-[#166534]',
  }[order.status] || 'bg-ink-100 text-ink-300'
  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-card">
      <div className="bg-[#fff7ed] px-5 py-3">
        <p className="font-body text-[11px] font-medium uppercase tracking-[0.08em] text-[#9a3412]">Delivery ticket</p>
      </div>
      <div className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-display text-base font-medium text-ink-950">{order.size_label} x {order.quantity}</p>
          <p className="mt-1 font-body text-xs text-ink-300">{money(order.total_ksh ?? order.price_ksh * order.quantity)} · ordered {timeAgo(order.created_at)}</p>
        </div>
        <span className={`rounded-full px-3 py-1 font-body text-[11px] font-medium uppercase tracking-[0.05em] ${badge}`}>{order.status}</span>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2">
        {steps.map(([key, label, icon], index) => {
          const done = index <= activeIndex
          return (
            <div key={key} className="relative text-center">
              {index > 0 ? <span className={`absolute right-1/2 top-5 h-px w-full ${done ? 'bg-tide-400' : 'bg-ink-100'}`} /> : null}
              <span className={`relative z-10 mx-auto flex h-10 w-10 items-center justify-center rounded-full ${done ? 'bg-tide-500 text-white' : 'bg-ink-50 text-ink-300'}`}><Icon name={icon} size={20} fill={key === 'delivered' && done ? 1 : 0} /></span>
              <span className={`mt-2 block font-body text-xs ${done ? 'text-ink-700' : 'text-ink-300'}`}>{label}</span>
            </div>
          )
        })}
      </div>
      </div>
    </div>
  )
}
