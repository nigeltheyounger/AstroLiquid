import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BottleCard } from '../../components/ui/BottleCard'
import { Button } from '../../components/ui/Button'
import { FieldError } from '../../components/ui/FieldError'
import { Icon } from '../../components/ui/Icon'
import { Spinner } from '../../components/ui/Spinner'
import { useStudent } from '../../context/StudentContext'
import { money } from '../../utils/format'

const icons = { '5L': 'water_drop', '10L': 'opacity', '20L': 'local_drink', '30L': 'propane_tank' }

export default function Home() {
  const { student, vendor, prices, loading, placeOrder } = useStudent()
  const [selected, setSelected] = useState(null)
  const [qty, setQty] = useState(1)
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [placed, setPlaced] = useState(null)
  const total = useMemo(() => selected ? Number(selected.price_ksh) * qty : 0, [selected, qty])

  if (loading) return <Spinner />
  if (!vendor) return <p className="rounded-lg bg-white p-6 text-center font-body text-sm text-ink-300 shadow-card">No active vendor is available right now.</p>
  if (placed) {
    return (
      <section className="rounded-lg bg-white p-8 text-center shadow-card">
        <Icon name="check_circle" size={48} fill={1} className="text-tide-400" />
        <h1 className="mt-4 font-display text-xl font-semibold text-ink-950">Order placed</h1>
        <p className="mt-2 font-mono text-[13px] text-ink-300">{placed.id}</p>
        <div className="mt-4"><span className="rounded-full bg-[#fef3c7] px-3 py-1 font-body text-[11px] font-medium uppercase tracking-[0.05em] text-[#92400e]">pending</span></div>
        <Link to="/student/orders" className="mt-5 inline-block font-body text-sm font-medium text-tide-500">View my orders</Link>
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
    <section>
      <div className="mb-5 rounded-lg bg-white p-4 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2"><Icon name="storefront" size={18} className="text-tide-400" /><span className="font-display text-[15px] font-medium text-ink-950">{vendor.name}</span></div>
          <a href={`tel:${vendor.phone}`} className="text-tide-400"><Icon name="phone" size={20} /></a>
        </div>
        <div className="mt-2 flex items-center gap-2 font-body text-[13px] text-ink-300"><Icon name="location_on" size={16} /> {vendor.location}</div>
      </div>
      <p className="mb-3 font-body text-[11px] font-medium uppercase tracking-[0.08em] text-ink-300">Select size</p>
      <div className="grid grid-cols-2 gap-3">
        {prices.map(price => <BottleCard key={price.id} size={price.size_label} litres={price.size_litres} priceKsh={price.price_ksh} iconName={icons[price.size_label]} unavailable={!price.is_available} selected={selected?.id === price.id} onClick={() => setSelected(price)} />)}
      </div>
      <p className="mb-3 mt-6 font-body text-[11px] font-medium uppercase tracking-[0.08em] text-ink-300">Quantity</p>
      <div className="my-4 flex items-center justify-center gap-4">
        <button disabled={qty === 1} onClick={() => setQty(q => Math.max(1, q - 1))} className="flex h-9 w-9 items-center justify-center rounded-md border border-ink-100 text-ink-700 disabled:text-ink-100"><Icon name="remove" size={20} /></button>
        <span className="min-w-12 text-center font-display text-2xl font-semibold text-ink-950">{qty}</span>
        <button onClick={() => setQty(q => q + 1)} className="flex h-9 w-9 items-center justify-center rounded-md border border-ink-100 text-ink-700"><Icon name="add" size={20} /></button>
      </div>
      <label className="font-body text-xs text-ink-300">Delivery note (optional)<input value={notes} onChange={e => setNotes(e.target.value)} className="mt-2 h-11 w-full rounded-md border border-ink-100 px-3 font-body text-sm text-ink-700 outline-none focus:border-tide-400 focus:shadow-focus" /></label>
      <FieldError>{error}</FieldError>
      {selected ? <div className="sticky bottom-[68px] -mx-5 mt-6 border-t border-ink-100 bg-white p-5 md:static md:mx-0 md:rounded-lg md:border md:border-ink-100">
        <div className="mb-3 flex items-center justify-between"><span className="font-body text-sm font-medium text-ink-700">{selected.size_label} x {qty}</span><span className="font-display text-xl font-semibold text-ink-950">{money(total)}</span></div>
        <Button loading={busy} disabled={!selected} onClick={submit} className="w-full md:w-40">Place order</Button>
      </div> : null}
    </section>
  )
}
