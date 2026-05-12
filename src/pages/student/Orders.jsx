import { Link } from 'react-router-dom'
import { Icon } from '../../components/ui/Icon'
import { OrderCard } from '../../components/ui/OrderCard'
import { Spinner } from '../../components/ui/Spinner'
import { useStudent } from '../../context/StudentContext'

export default function Orders() {
  const { orders, loading } = useStudent()
  if (loading) return <Spinner />
  if (!orders.length) {
    return (
      <section className="rounded-lg bg-white p-10 text-center shadow-card">
        <Icon name="inbox" size={48} className="mx-auto text-ink-200" />
        <h1 className="mt-4 font-display text-base font-medium text-ink-300">No orders yet</h1>
        <Link to="/student" className="mt-3 inline-block font-body text-sm text-tide-500">Place your first order</Link>
      </section>
    )
  }
  return <section>{orders.map(order => <OrderCard key={order.id} order={order} role="student" />)}</section>
}
