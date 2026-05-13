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
  const { session, role, loading, demoSignIn } = useAuth()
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

  function startDemo(nextRole) {
    demoSignIn(nextRole)
    navigate(nextRole === 'vendor' ? '/vendor' : '/student', { replace: true })
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#eaf6fb] px-5 py-12">
      <section className="w-full max-w-[420px] overflow-hidden rounded-xl bg-white shadow-raise">
        <div className="bg-ink-950 p-8 text-white">
          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-tide-400"><Icon name="water_drop" size={30} /></span>
          <h1 className="mt-5 font-display text-[30px] font-semibold leading-tight">Get into AquaFill</h1>
          <p className="mt-2 font-body text-sm text-tide-100">Use demo mode for the presentation, or sign in with OTP when SMS is ready.</p>
        </div>

        <div className="p-8">
        <div className="mb-6 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => startDemo('vendor')} className="rounded-lg border border-ink-100 bg-white p-4 text-left shadow-card transition-colors duration-150 hover:border-tide-400">
            <Icon name="storefront" size={22} className="text-tide-500" />
            <span className="mt-2 block font-display text-[15px] font-medium text-ink-950">Demo vendor</span>
          </button>
          <button type="button" onClick={() => startDemo('student')} className="rounded-lg border border-ink-100 bg-white p-4 text-left shadow-card transition-colors duration-150 hover:border-tide-400">
            <Icon name="school" size={22} className="text-tide-500" />
            <span className="mt-2 block font-display text-[15px] font-medium text-ink-950">Demo student</span>
          </button>
        </div>

        <div className="mb-6 h-px bg-ink-100" />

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
        </div>
      </section>
    </main>
  )
}
