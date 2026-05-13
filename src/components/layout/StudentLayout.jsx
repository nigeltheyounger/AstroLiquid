import { NavLink, Outlet } from 'react-router-dom'
import { StudentProvider } from '../../context/StudentContext'
import { signOut } from '../../lib/auth'
import { Icon } from '../ui/Icon'

export function StudentLayout() {
  const items = [['Order', '/student', 'water_drop'], ['My Orders', '/student/orders', 'receipt_long']]
  return (
    <StudentProvider>
      <div className="min-h-screen bg-[#eaf6fb] pb-28">
        <header className="sticky top-0 z-10 bg-ink-950 text-white shadow-raise">
          <div className="mx-auto flex max-w-[480px] items-center justify-between px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-tide-400 text-white"><Icon name="water_drop" size={22} /></span>
              <div>
                <div className="font-display text-lg font-semibold leading-none">AquaFill</div>
                <div className="mt-1 font-body text-[11px] text-tide-100">Campus refill service</div>
              </div>
            </div>
            <button onClick={signOut} className="flex h-9 w-9 items-center justify-center rounded-md bg-white/10 text-tide-100 hover:text-white"><Icon name="logout" size={20} /></button>
          </div>
        </header>
        <main className="mx-auto max-w-[480px] px-4 py-5"><Outlet /></main>
        <nav className="fixed bottom-4 left-1/2 z-20 grid w-[calc(100%-32px)] max-w-[448px] -translate-x-1/2 grid-cols-2 rounded-xl border border-ink-100 bg-white p-2 shadow-raise">
          {items.map(([label, to, icon]) => (
            <NavLink key={to} to={to} end={to === '/student'} className={({ isActive }) => `flex items-center justify-center gap-2 rounded-md py-3 font-body text-[12px] font-medium transition-colors duration-150 ${isActive ? 'bg-ink-950 text-white' : 'text-ink-300 hover:bg-ink-50'}`}>
              <Icon name={icon} size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </StudentProvider>
  )
}
