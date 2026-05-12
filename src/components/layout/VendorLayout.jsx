import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { VendorProvider, useVendor } from '../../context/VendorContext'
import { signOut } from '../../lib/auth'
import { Icon } from '../ui/Icon'
import { Spinner } from '../ui/Spinner'

function Shell() {
  const { vendor, orders, loading, hasNewOrder, clearNewOrder } = useVendor()
  const location = useLocation()
  const pending = orders.filter(order => order.status === 'pending').length
  const items = [
    ['Overview', '/vendor', 'grid_view'],
    ['Prices', '/vendor/prices', 'payments'],
    ['Orders', '/vendor/orders', 'receipt_long'],
  ]

  useEffect(() => {
    if (location.pathname === '/vendor/orders' && hasNewOrder) clearNewOrder()
  }, [location.pathname, hasNewOrder, clearNewOrder])

  if (loading) return <main className="flex min-h-screen items-center justify-center bg-ink-50"><Spinner /></main>

  return (
    <div className="min-h-screen bg-ink-50 md:pl-[220px]">
      <aside className="fixed left-0 top-0 hidden h-screen w-[220px] flex-col border-r border-ink-100 bg-white md:flex">
        <div className="p-5">
          <div className="flex items-center gap-2 font-display text-lg font-semibold text-ink-950"><Icon name="water_drop" size={18} className="text-tide-400" /> AquaFill</div>
          <div className="mt-2 flex min-w-0 items-center gap-1 font-body text-[13px] text-ink-300"><Icon name="storefront" size={16} /> <span className="truncate">{vendor?.name}</span></div>
        </div>
        <nav className="flex-1 px-3">
          {items.map(([label, to, icon]) => (
            <NavLink key={to} to={to} end={to === '/vendor'} className={({ isActive }) => `relative mb-1 flex items-center gap-3 rounded-r-md px-4 py-[10px] font-body text-sm font-medium transition-colors duration-150 ${isActive ? 'border-l-2 border-tide-500 bg-tide-50 text-tide-700' : 'text-ink-300 hover:bg-ink-50'}`}>
              <Icon name={icon} size={20} />
              <span>{label}</span>
              {label === 'Orders' && pending > 0 ? <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-tide-500 px-1 font-body text-[11px] font-medium text-white">{pending}</span> : null}
              {label === 'Orders' && hasNewOrder && location.pathname !== '/vendor/orders' ? <Icon name="circle" size={8} fill={1} className="absolute right-2 top-2 text-tide-400" /> : null}
            </NavLink>
          ))}
        </nav>
        <button onClick={signOut} className="m-3 flex items-center gap-3 rounded-md px-4 py-[10px] text-left font-body text-sm font-medium text-ink-300 hover:text-ink-700"><Icon name="logout" size={20} /> Sign out</button>
      </aside>
      <main className="px-5 py-8 pb-24 md:p-8"><Outlet /></main>
      <nav className="fixed bottom-0 left-0 right-0 z-20 grid grid-cols-3 border-t border-ink-100 bg-white md:hidden">
        {items.map(([label, to, icon]) => (
          <NavLink key={to} to={to} end={to === '/vendor'} className={({ isActive }) => `relative flex flex-col items-center gap-1 py-3 font-body text-[11px] font-medium ${isActive ? 'text-tide-500' : 'text-ink-300'}`}>
            <Icon name={icon} size={20} />
            {label}
            {label === 'Orders' && hasNewOrder && location.pathname !== '/vendor/orders' ? <Icon name="circle" size={8} fill={1} className="absolute right-8 top-2 text-tide-400" /> : null}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

export function VendorLayout() {
  return <VendorProvider><Shell /></VendorProvider>
}
