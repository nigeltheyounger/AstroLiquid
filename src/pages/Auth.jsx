import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { FieldError } from '../components/ui/FieldError'
import { Icon } from '../components/ui/Icon'
import { OtpInput } from '../components/ui/OtpInput'
import { useAuth } from '../context/AuthContext'
import { sendEmailOtp, sendOtp, verifyEmailOtp, verifyOtp } from '../lib/auth'
import { with254 } from '../utils/format'

export default function Auth() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { session, role, loading } = useAuth()
  const [step, setStep] = useState('enter_phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [emailMode, setEmailMode] = useState(false)
  const cleanPhone = useMemo(() => with254(phone), [phone])

  useEffect(() => {
    if (seconds <= 0) return
    const id = setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000)
    return () => clearInterval(id)
  }, [seconds])

  if (!loading && session && role) return <Navigate to={role === 'vendor' ? '/vendor' : '/student'} replace />

  async function handleSend() {
    setBusy(true)
    setError('')
    try {
      try {
        await sendOtp(cleanPhone)
      } catch {
        await sendEmailOtp(cleanPhone)
        setEmailMode(true)
      }
      setStep('enter_otp')
      setSeconds(60)
    } catch (err) {
      setError(err.message || 'Could not send code')
    } finally {
      setBusy(false)
    }
  }

  async function handleVerify() {
    setBusy(true)
    setError('')
    try {
      if (emailMode) await verifyEmailOtp(cleanPhone, otp)
      else await verifyOtp(cleanPhone, otp)
      setStep('choose_role')
    } catch (err) {
      const message = /expired/i.test(err.message) ? 'Code expired - request a new one' : err.message || 'Invalid code'
      setError(message)
      if (/expired/i.test(message)) setSeconds(0)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink-50 px-5 py-12">
      <section className="w-full max-w-[400px] rounded-xl bg-white p-8 shadow-card">
        <div className="mb-8 text-center">
          <Icon name="water_drop" size={32} className="text-tide-400" />
          <h1 className="mt-3 font-display text-[22px] font-semibold text-ink-950">Sign in</h1>
        </div>

        {step === 'enter_phone' ? (
          <form onSubmit={e => { e.preventDefault(); handleSend() }}>
            <label className="font-body text-[13px] font-medium text-ink-700">Phone</label>
            <div className="relative mt-2">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-ink-300">+254</span>
              <input value={phone} onChange={e => setPhone(e.target.value)} className="h-11 w-full rounded-md border border-ink-100 pl-14 pr-3 font-mono text-sm text-ink-700 outline-none transition-colors duration-150 focus:border-tide-400 focus:shadow-focus" placeholder="712345678" />
            </div>
            <FieldError>{error}</FieldError>
            <Button loading={busy} className="mt-5 w-full" disabled={phone.replace(/\D/g, '').length < 9}>Send code</Button>
          </form>
        ) : null}

        {step === 'enter_otp' ? (
          <form onSubmit={e => { e.preventDefault(); handleVerify() }}>
            <OtpInput value={otp} onChange={setOtp} />
            <div className="mt-4 text-center font-body text-[13px] text-ink-300">
              {seconds > 0 ? `Resend in 0:${String(seconds).padStart(2, '0')}` : <button type="button" onClick={handleSend} className="underline">Resend code</button>}
            </div>
            <FieldError>{error}</FieldError>
            <Button loading={busy} className="mt-5 w-full" disabled={otp.length !== 6}>Verify</Button>
          </form>
        ) : null}

        {step === 'choose_role' ? (
          <div>
            <h2 className="mb-4 font-display text-lg font-medium text-ink-950">What are you?</h2>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => navigate('/onboard/vendor')} className="rounded-lg border border-ink-100 p-4 text-left hover:border-tide-400">
                <Icon name="storefront" size={24} className="text-tide-500" />
                <span className="mt-2 block font-display text-base font-medium text-ink-900">Vendor</span>
              </button>
              <button onClick={() => navigate('/onboard/student')} className="rounded-lg border border-ink-100 p-4 text-left hover:border-tide-400">
                <Icon name="school" size={24} className="text-tide-500" />
                <span className="mt-2 block font-display text-base font-medium text-ink-900">Student</span>
              </button>
            </div>
            {params.get('role') ? <button className="mt-4 font-body text-sm text-tide-500" onClick={() => navigate(`/onboard/${params.get('role')}`)}>Continue as {params.get('role')}</button> : null}
          </div>
        ) : null}
      </section>
    </main>
  )
}
