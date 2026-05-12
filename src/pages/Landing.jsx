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
    <main className="min-h-screen bg-white px-6 py-12">
      <section className="relative mx-auto max-w-[480px]">
        <Icon name="water_drop" size={120} className="absolute -right-2 top-8 text-tide-200 opacity-40" />
        <div className="relative">
          <h1 className="font-display text-[28px] font-semibold text-ink-950">AquaFill</h1>
          <p className="mt-2 font-body text-base text-ink-300">Water refills for student residences, ordered in a few taps.</p>
        </div>
        <div className="my-8 h-px bg-ink-100" />
        <div className="space-y-3">
          <PortalCard icon="storefront" title="Vendor portal" subtitle="Manage prices and incoming orders" to="/auth?role=vendor" />
          <PortalCard icon="school" title="Student portal" subtitle="Order water to your room" to="/auth?role=student" />
        </div>
        <footer className="mt-8 font-body text-xs text-ink-300">{counts.orderCount} live orders · {counts.vendorCount} active vendors</footer>
      </section>
    </main>
  )
}
