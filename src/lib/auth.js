import { supabase } from './supabase'
import { signOutDemo } from './demo'

const emailFromPhone = (phone) => `${phone.replace(/\D/g, '')}@aquafill.local`

export async function sendOtp(phone) {
  const { error } = await supabase.auth.signInWithOtp({ phone })
  if (error) throw error
}

export async function sendEmailOtp(phone) {
  const { error } = await supabase.auth.signInWithOtp({ email: emailFromPhone(phone) })
  if (error) throw error
}

export async function verifyOtp(phone, token) {
  const { data, error } = await supabase.auth.verifyOtp({
    phone,
    token,
    type: 'sms',
  })
  if (error) throw error
  return data.session
}

export async function verifyEmailOtp(phone, token) {
  const { data, error } = await supabase.auth.verifyOtp({
    email: emailFromPhone(phone),
    token,
    type: 'email',
  })
  if (error) throw error
  return data.session
}

export async function signOut() {
  signOutDemo()
  await supabase.auth.signOut()
}

export async function getSession() {
  const { data } = await supabase.auth.getSession()
  return data.session
}
