import { MetricCard } from '../../components/ui/MetricCard'
import { OrderCard } from '../../components/ui/OrderCard'
import { useVendor } from '../../context/VendorContext'
import { money, todayLabel } from '../../utils/format'

export default function Overview() {
  const { orders, newOrderIds } = useVendor()
  const today = new Date().toDateString()
  const todayOrders = orders.filter(order => new Date(order.created_at).toDateString() === today)
  const revenue = todayOrders.filter(order => order.status === 'delivered').reduce((sum, order) => sum + Number(order.total_ksh ?? order.price_ksh * order.quantity), 0)
  const delivered = orders.filter(order => order.status === 'delivered').length
  const pending = orders.filter(order => order.status === 'pending').length

  return (
    <section>
      <h1 className="font-display text-2xl font-semibold text-ink-950">Overview</h1>
      <p className="mt-1 font-body text-sm text-ink-300">{todayLabel()}</p>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard label="Orders today" value={todayOrders.length} iconName="shopping_bag" />
        <MetricCard label="Pending" value={pending} iconName="schedule" accent />
        <MetricCard label="Revenue today" value={money(revenue)} iconName="payments" />
        <MetricCard label="All-time delivered" value={delivered} iconName="check_circle" />
      </div>
      <div className="mt-8">
        <h2 className="mb-4 font-display text-base font-medium text-ink-950">Recent activity</h2>
        {orders.slice(0, 5).length ? orders.slice(0, 5).map(order => <OrderCard key={order.id} order={order} role="vendor" compact isNew={newOrderIds.includes(order.id)} />) : <Empty />}
      </div>
    </section>
  )
}

function Empty() {
  return <div className="rounded-lg bg-white p-8 text-center shadow-card"><p className="font-display text-base font-medium text-ink-300">No orders yet</p></div>
}
