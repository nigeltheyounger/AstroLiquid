import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { Toggle } from '../../components/ui/Toggle'
import { useVendor } from '../../context/VendorContext'
import { bottleSizes, upsertBottlePrices } from '../../lib/db'
import { isDemoSession, saveDemoPrices } from '../../lib/demo'

export default function Prices() {
  const { vendor, prices, setPrices } = useVendor()
  const [draft, setDraft] = useState([])
  const [busy, setBusy] = useState(false)
  const changed = JSON.stringify(draft) !== JSON.stringify(prices)

  useEffect(() => {
    const merged = bottleSizes.map(base => ({ ...base, ...(prices.find(p => p.size_label === base.size_label) ?? {}) }))
    setDraft(merged)
  }, [prices])

  function patch(index, update) {
    setDraft(prev => prev.map((item, i) => i === index ? { ...item, ...update } : item))
  }

  async function save() {
    setBusy(true)
    if (isDemoSession()) {
      setPrices(saveDemoPrices(draft))
      toast.success('Prices saved')
      setBusy(false)
      return
    }
    await upsertBottlePrices(vendor.id, draft)
    setPrices(draft.map(item => ({ ...item, updated_at: new Date().toISOString() })))
    toast.success('Prices saved')
    setBusy(false)
  }

  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-semibold text-ink-950">Refill prices</h1>
        {changed ? <Button loading={busy} onClick={save}>Save changes</Button> : null}
      </div>
      <div className="mt-6 rounded-lg bg-white p-5 shadow-card">
        <div className="divide-y divide-ink-100">
          {draft.map((item, index) => (
            <div key={item.size_label} className="flex flex-wrap items-center gap-4 py-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-tide-50 text-tide-400"><Icon name={item.iconName} size={24} /></span>
              <div className="min-w-[120px] flex-1"><p className="font-display text-[15px] font-medium text-ink-900">{item.size_label}</p><p className="font-body text-xs text-ink-300">{item.size_litres} litres</p><p className="mt-1 font-body text-[11px] text-ink-300">Updated {item.updated_at ? new Date(item.updated_at).toLocaleDateString() : 'today'}</p></div>
              <span className="font-body text-sm text-ink-300">KSh</span>
              <input type="number" value={item.price_ksh} onChange={e => patch(index, { price_ksh: Number(e.target.value) })} className="h-10 w-20 rounded-md border border-ink-100 px-2 text-right font-mono text-sm outline-none focus:border-tide-400 focus:shadow-focus" />
              <Toggle checked={item.is_available} onChange={checked => patch(index, { is_available: checked })} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
