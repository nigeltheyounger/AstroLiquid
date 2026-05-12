import { NavLink, Outlet } from 'react-router-dom'
import { StudentProvider } from '../../context/StudentContext'
import { signOut } from '../../lib/auth'
import { Icon } from '../ui/Icon'

export function StudentLayout() {
  const items = [['Order', '/student', 'water_drop'], ['My Orders', '/student/orders', 'receipt_long']]
  return (
    <StudentProvider>
      <div className="min-h-screen bg-ink-50 pb-24">
        <header className="sticky top-0 z-10 border-b border-ink-100 bg-white">
          <div className="mx-auto flex max-w-[480px] items-center justify-between px-5 py-4">
            <div className="flex items-center gap-2 font-display text-lg font-semibold text-ink-950"><Icon name="water_drop" size={20} className="text-tide-400" /> AquaFill</div>
            <button onClick={signOut} className="text-ink-300 hover:text-ink-700"><Icon name="logout" size={20} /></button>
          </div>
        </header>
        <main className="mx-auto max-w-[480px] px-5 py-6"><Outlet /></main>
        <nav className="fixed bottom-0 left-0 right-0 z-20 grid grid-cols-2 border-t border-ink-100 bg-white">
          {items.map(([label, to, icon]) => (
            <NavLink key={to} to={to} end={to === '/student'} className={({ isActive }) => `flex flex-col items-center gap-1 py-3 font-body text-[11px] font-medium ${isActive ? 'text-tide-500' : 'text-ink-300'}`}>
              <Icon name={icon} size={20} />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </StudentProvider>
  )
}
