import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Icon } from '../../components/ui/Icon'
import { OrderCard } from '../../components/ui/OrderCard'
import { Spinner } from '../../components/ui/Spinner'
import { useStudent } from '../../context/StudentContext'
import { money } from '../../utils/format'

const tabs = ['all', 'pending', 'confirmed', 'delivered', 'cancelled']

export default function Orders() {
  const [tab, setTab] = useState('all')
  const { orders, loading } = useStudent()
  if (loading) return <Spinner />
  const due = orders.filter(order => !['delivered', 'cancelled'].includes(order.status)).reduce((sum, order) => sum + Number(order.total_ksh ?? order.price_ksh * order.quantity), 0)
  const shown = tab === 'all' ? orders : orders.filter(order => order.status === tab)

  if (!orders.length) {
    return (
      <section className="rounded-lg bg-white p-10 text-center shadow-card">
        <Icon name="inbox" size={48} className="mx-auto text-ink-200" />
        <h1 className="mt-4 font-display text-base font-medium text-ink-300">No orders yet</h1>
        <Link to="/student" className="mt-3 inline-block font-body text-sm text-tide-500">Place your first order</Link>
      </section>
    )
  }
  return (
    <section className="space-y-5">
      <div className="overflow-hidden rounded-xl bg-ink-950 text-white shadow-raise">
        <div className="bg-tide-500 px-5 py-3">
          <p className="font-body text-[11px] font-medium uppercase tracking-[0.08em]">My refill ledger</p>
        </div>
        <div className="p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-body text-[11px] font-medium uppercase tracking-[0.08em] text-tide-100">Outstanding</p>
            <p className="mt-1 font-display text-[34px] font-semibold">{money(due)}</p>
          </div>
          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-white text-tide-500"><Icon name="payments" size={24} /></span>
        </div>
        <p className="mt-3 font-body text-sm text-tide-100">Pay on delivery after the vendor confirms your refill.</p>
        </div>
      </div>

      <div className="flex overflow-x-auto rounded-xl bg-white p-2 shadow-card">
        {tabs.map(item => (
          <button key={item} onClick={() => setTab(item)} className={`whitespace-nowrap rounded-md px-4 py-2 capitalize transition-colors duration-150 ${tab === item ? 'bg-ink-950 font-display text-sm font-medium text-white' : 'font-body text-sm text-ink-300'}`}>{item}</button>
        ))}
      </div>

      <div>
        {shown.length ? shown.map(order => <OrderCard key={order.id} order={order} role="student" />) : (
          <div className="rounded-lg bg-white p-8 text-center shadow-card">
            <Icon name="inbox" size={48} className="mx-auto text-ink-200" />
            <p className="mt-3 font-display text-base font-medium text-ink-300">No {tab} orders</p>
          </div>
        )}
      </div>
    </section>
  )
}
