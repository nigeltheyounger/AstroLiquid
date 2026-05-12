import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { FieldError } from '../../components/ui/FieldError'
import { useAuth } from '../../context/AuthContext'
import { createStudentProfile } from '../../lib/db'
import { phoneFromUser } from '../../utils/format'

export default function StudentOnboard() {
  const navigate = useNavigate()
  const { user, refreshRole } = useAuth()
  const [profile, setProfile] = useState({ name: '', phone: phoneFromUser(user), room_number: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await createStudentProfile(profile)
      await refreshRole()
      navigate('/student', { replace: true })
    } catch (err) {
      setError(err.message || 'Could not save profile')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink-50 px-5 py-12">
      <form onSubmit={submit} className="w-full max-w-[400px] rounded-xl bg-white p-8 shadow-card">
        <h1 className="font-display text-xl font-semibold text-ink-950">Your profile</h1>
        <p className="mt-1 font-body text-sm text-ink-300">We use this to deliver your order.</p>
        <label className="mt-6 block font-body text-[13px] font-medium text-ink-700">Full name<input value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} className="mt-2 h-11 w-full rounded-md border border-ink-100 px-3 outline-none focus:border-tide-400 focus:shadow-focus" /></label>
        <label className="mt-4 block font-body text-[13px] font-medium text-ink-700">Phone<input readOnly value={profile.phone} className="mt-2 h-11 w-full rounded-md border border-ink-100 px-3 font-mono text-sm text-ink-700" /></label>
        <label className="mt-4 block font-body text-[13px] font-medium text-ink-700">Room number<input placeholder="e.g. B12" value={profile.room_number} onChange={e => setProfile({ ...profile, room_number: e.target.value })} className="mt-2 h-11 w-full rounded-md border border-ink-100 px-3 outline-none focus:border-tide-400 focus:shadow-focus" /></label>
        <FieldError>{error}</FieldError>
        <Button loading={busy} disabled={!profile.name || !profile.room_number} className="mt-6 w-full">Continue</Button>
      </form>
    </main>
  )
}
