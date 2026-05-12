import { useState } from 'react'
import { Icon } from '../../components/ui/Icon'
import { OrderCard } from '../../components/ui/OrderCard'
import { useVendor } from '../../context/VendorContext'

const tabs = ['all', 'pending', 'confirmed', 'delivered', 'cancelled']

export default function Orders() {
  const [tab, setTab] = useState('all')
  const { orders, updateStatus, newOrderIds } = useVendor()
  const shown = tab === 'all' ? orders : orders.filter(order => order.status === tab)

  return (
    <section>
      <h1 className="font-display text-2xl font-semibold text-ink-950">Orders</h1>
      <div className="mt-5 flex overflow-x-auto">
        {tabs.map(item => (
          <button key={item} onClick={() => setTab(item)} className={`px-4 py-2 capitalize ${tab === item ? 'border-b-2 border-tide-500 font-display text-sm font-medium text-tide-500' : 'font-body text-sm text-ink-300'}`}>{item}</button>
        ))}
      </div>
      <div className="mt-5">
        {shown.length ? shown.map(order => <OrderCard key={order.id} order={order} role="vendor" onStatusChange={updateStatus} isNew={newOrderIds.includes(order.id)} />) : (
          <div className="rounded-lg bg-white p-10 text-center shadow-card">
            <Icon name="inbox" size={48} className="mx-auto text-ink-200" />
            <p className="mt-3 font-display text-base font-medium text-ink-300">No orders here</p>
          </div>
        )}
      </div>
    </section>
  )
}
