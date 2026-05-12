import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { FieldError } from '../../components/ui/FieldError'
import { Icon } from '../../components/ui/Icon'
import { StepIndicator } from '../../components/ui/StepIndicator'
import { Toggle } from '../../components/ui/Toggle'
import { useAuth } from '../../context/AuthContext'
import { bottleSizes, createVendor, upsertBottlePrices } from '../../lib/db'
import { money, phoneFromUser } from '../../utils/format'

function Field({ label, children }) {
  return <label className="block"><span className="font-body text-[13px] font-medium text-ink-700">{label}</span>{children}</label>
}

export default function VendorOnboard() {
  const navigate = useNavigate()
  const { user, refreshRole } = useAuth()
  const [step, setStep] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [profile, setProfile] = useState({ name: '', phone: phoneFromUser(user), email: user?.email?.includes('@aquafill.local') ? '' : user?.email ?? '', location: '', description: '' })
  const [prices, setPrices] = useState(bottleSizes)

  function setPrice(index, patch) {
    setPrices(prev => prev.map((item, i) => i === index ? { ...item, ...patch } : item))
  }

  async function launch() {
    setBusy(true)
    setError('')
    try {
      const vendor = await createVendor(profile)
      await upsertBottlePrices(vendor.id, prices)
      await refreshRole()
      navigate('/vendor', { replace: true })
    } catch (err) {
      setError(err.message || 'Could not launch shop')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink-50 px-5 py-12">
      <section className="w-full max-w-[560px] rounded-xl bg-white p-8 shadow-card">
        <StepIndicator steps={['Details', 'Pricing', 'Review']} current={step} />
        {step === 0 ? (
          <div className="space-y-4">
            <Field label="Business name"><input required value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} className="mt-2 h-11 w-full rounded-md border border-ink-100 px-3 outline-none focus:border-tide-400 focus:shadow-focus" /></Field>
            <Field label="Phone"><div className="relative mt-2"><input readOnly value={profile.phone} className="h-11 w-full rounded-md border border-ink-100 px-3 pr-10 font-mono text-sm text-ink-700" /><Icon name="lock" size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-300" /></div></Field>
            <Field label="Email (optional)"><input value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })} className="mt-2 h-11 w-full rounded-md border border-ink-100 px-3 outline-none focus:border-tide-400 focus:shadow-focus" /></Field>
            <Field label="Location"><input required placeholder="e.g. Block A ground floor" value={profile.location} onChange={e => setProfile({ ...profile, location: e.target.value })} className="mt-2 h-11 w-full rounded-md border border-ink-100 px-3 outline-none focus:border-tide-400 focus:shadow-focus" /></Field>
            <Field label="Description (optional)"><textarea rows={3} value={profile.description} onChange={e => setProfile({ ...profile, description: e.target.value })} className="mt-2 w-full rounded-md border border-ink-100 px-3 py-3 outline-none focus:border-tide-400 focus:shadow-focus" /></Field>
            <Button className="w-full" disabled={!profile.name || !profile.location} onClick={() => setStep(1)}>Continue</Button>
          </div>
        ) : null}
        {step === 1 ? (
          <div>
            <h1 className="font-display text-lg font-semibold text-ink-950">Set your prices</h1>
            <p className="mt-1 font-body text-sm text-ink-300">Students will see these when ordering.</p>
            <div className="mt-6 divide-y divide-ink-100">
              {prices.map((item, index) => (
                <div key={item.size_label} className="flex items-center gap-4 py-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-tide-50 text-tide-400"><Icon name={item.iconName} size={24} /></span>
                  <div className="flex-1"><p className="font-display text-[15px] font-medium text-ink-900">{item.size_label}</p><p className="font-body text-xs text-ink-300">{item.size_litres} litres</p></div>
                  <span className="font-body text-sm text-ink-300">KSh</span>
                  <input type="number" value={item.price_ksh} onChange={e => setPrice(index, { price_ksh: Number(e.target.value) })} className="h-10 w-20 rounded-md border border-ink-100 px-2 text-right font-mono text-sm outline-none focus:border-tide-400 focus:shadow-focus" />
                  <Toggle checked={item.is_available} onChange={checked => setPrice(index, { is_available: checked })} />
                </div>
              ))}
            </div>
            <div className="mt-6 flex justify-between"><Button variant="ghost" onClick={() => setStep(0)}>Back</Button><Button onClick={() => setStep(2)}>Review</Button></div>
          </div>
        ) : null}
        {step === 2 ? (
          <div>
            <div className="rounded-lg bg-white p-5 shadow-card">
              <div className="divide-y divide-ink-100">
                {['name', 'phone', 'email', 'location'].map(key => <div key={key} className="flex justify-between gap-4 py-3"><span className="font-body text-xs text-ink-300">{key}</span><span className="text-right font-body text-sm font-medium text-ink-900">{profile[key] || '-'}</span></div>)}
              </div>
              <div className="mt-5 divide-y divide-ink-100">
                {prices.map(item => <div key={item.size_label} className="flex items-center gap-3 py-3"><Icon name={item.iconName} size={24} className="text-tide-400" /><span className="flex-1 font-display text-[15px] font-medium text-ink-900">{item.size_label}</span><span className="font-display text-[15px] font-medium text-tide-500">{money(item.price_ksh)}</span><span className={`rounded-full px-2 py-1 text-[11px] font-medium ${item.is_available ? 'bg-tide-100 text-tide-500' : 'bg-ink-100 text-ink-300'}`}>{item.is_available ? 'Available' : 'Paused'}</span></div>)}
              </div>
            </div>
            <FieldError>{error}</FieldError>
            <div className="mt-6 flex justify-between"><Button variant="ghost" onClick={() => setStep(1)}>Back</Button><Button loading={busy} onClick={launch}>Launch shop</Button></div>
          </div>
        ) : null}
      </section>
    </main>
  )
}
