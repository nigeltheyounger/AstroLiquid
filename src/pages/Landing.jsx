import { Link, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Icon } from '../components/ui/Icon'
import { Spinner } from '../components/ui/Spinner'
import { useAuth } from '../context/AuthContext'
import { getPublicCounts } from '../lib/db'

function PortalCard({ icon, title, subtitle, to }) {
  return (
    <Link to={to} className="flex items-center gap-4 rounded-lg border border-ink-100 bg-white px-5 py-4 transition-colors duration-150 ease-in hover:border-tide-400 [&:hover_.portal-icon]:bg-tide-100">
      <span className="portal-icon flex h-10 w-10 items-center justify-center rounded-md bg-tide-50 text-tide-500 transition-colors duration-150"><Icon name={icon} size={22} /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base font-medium text-ink-900">{title}</span>
        <span className="block font-body text-[13px] text-ink-300">{subtitle}</span>
      </span>
      <Icon name="chevron_right" size={22} className="text-ink-300" />
    </Link>
  )
}

export default function Landing() {
  const { session, role, loading } = useAuth()
  const [counts, setCounts] = useState({ vendorCount: 0, orderCount: 0 })
  useEffect(() => { getPublicCounts().then(setCounts).catch(() => {}) }, [])

  if (loading) return <main className="flex min-h-screen items-center justify-center bg-white"><Spinner /></main>
  if (session && role) return <Navigate to={role === 'vendor' ? '/vendor' : '/student'} replace />

  return (
    <main className="min-h-screen bg-[#eaf6fb] px-6 py-12">
      <section className="relative mx-auto max-w-[480px]">
        <div className="overflow-hidden rounded-xl bg-ink-950 text-white shadow-raise">
          <div className="bg-tide-500 px-5 py-3">
            <p className="font-body text-[11px] font-medium uppercase tracking-[0.08em]">Student residence water</p>
          </div>
          <div className="relative p-6">
            <Icon name="water_drop" size={120} className="absolute -right-3 top-4 text-white opacity-10" />
            <div className="relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white text-tide-500"><Icon name="water_drop" size={30} /></div>
              <h1 className="mt-5 font-display text-[34px] font-semibold leading-tight">AquaFill</h1>
              <p className="mt-2 max-w-[320px] font-body text-base text-tide-100">Order refills, track delivery, and know exactly what is due.</p>
            </div>
          </div>
        </div>
        <div className="mt-5 space-y-3">
          <PortalCard icon="storefront" title="Vendor portal" subtitle="Manage prices and incoming orders" to="/auth?role=vendor" />
          <PortalCard icon="school" title="Student portal" subtitle="Order water to your room" to="/auth?role=student" />
        </div>
        <footer className="mt-5 rounded-lg bg-white px-4 py-3 font-body text-xs text-ink-300 shadow-card">{counts.orderCount} live orders · {counts.vendorCount} active vendors</footer>
      </section>
    </main>
  )
}
