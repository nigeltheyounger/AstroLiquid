import { supabase } from './supabase'

export const bottleSizes = [
  { size_label: '5L', size_litres: 5, price_ksh: 30, is_available: true, iconName: 'water_drop' },
  { size_label: '10L', size_litres: 10, price_ksh: 50, is_available: true, iconName: 'opacity' },
  { size_label: '20L', size_litres: 20, price_ksh: 90, is_available: true, iconName: 'local_drink' },
  { size_label: '30L', size_litres: 30, price_ksh: 130, is_available: true, iconName: 'propane_tank' },
]

async function currentUser() {
  const { data, error } = await supabase.auth.getUser()
  if (error) throw error
  return data.user
}

export async function createVendor(profile) {
  const user = await currentUser()
  const { data, error } = await supabase.from('vendors').insert({ ...profile, user_id: user.id }).select().single()
  if (error) throw error
  return data
}

export async function getMyVendorProfile() {
  const user = await currentUser()
  if (!user) return null
  const { data, error } = await supabase.from('vendors').select('*').eq('user_id', user.id).single()
  if (error) return null
  return data
}

export async function updateVendorProfile(id, updates) {
  const { error } = await supabase.from('vendors').update(updates).eq('id', id)
  if (error) throw error
}

export async function getActiveVendor() {
  const { data, error } = await supabase.from('vendors').select('*').eq('is_active', true).limit(1).single()
  if (error) return null
  return data
}

export async function getPublicCounts() {
  const [vendors, orders] = await Promise.all([
    supabase.from('vendors').select('id', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('orders').select('id', { count: 'exact', head: true }),
  ])
  return { vendorCount: vendors.count ?? 0, orderCount: orders.count ?? 0 }
}

export async function upsertBottlePrices(vendorId, sizes) {
  const rows = sizes.map(({ iconName, ...s }) => ({ ...s, vendor_id: vendorId }))
  const { error } = await supabase.from('bottle_prices').upsert(rows, { onConflict: 'vendor_id,size_label' })
  if (error) throw error
}

export async function getBottlePrices(vendorId) {
  const { data, error } = await supabase.from('bottle_prices').select('*').eq('vendor_id', vendorId).order('size_litres')
  if (error) throw error
  return data ?? []
}

export async function createStudentProfile(profile) {
  const user = await currentUser()
  const { data, error } = await supabase.from('students').upsert({ ...profile, user_id: user.id }, { onConflict: 'user_id' }).select().single()
  if (error) throw error
  return data
}

export async function getMyStudentProfile() {
  const user = await currentUser()
  if (!user) return null
  const { data, error } = await supabase.from('students').select('*').eq('user_id', user.id).single()
  if (error) return null
  return data
}

export async function placeOrder(order) {
  const { data, error } = await supabase.from('orders').insert(order).select().single()
  if (error) throw error
  return data
}

export async function getOrdersByStudent(studentId) {
  const { data, error } = await supabase.from('orders').select('*, vendors ( name )').eq('student_id', studentId).order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function getOrdersByVendor(vendorId) {
  const { data, error } = await supabase.from('orders').select('*, students ( name, phone, room_number )').eq('vendor_id', vendorId).order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function updateOrderStatus(orderId, status) {
  const { error } = await supabase.from('orders').update({ status }).eq('id', orderId)
  if (error) throw error
}

export function subscribeToVendorOrders(vendorId, onInsert, onUpdate) {
  return supabase.channel(`vendor-orders-${vendorId}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders', filter: `vendor_id=eq.${vendorId}` }, payload => onInsert(payload.new))
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `vendor_id=eq.${vendorId}` }, payload => onUpdate(payload.new))
    .subscribe()
}

export function subscribeToStudentOrders(studentId, onUpdate) {
  return supabase.channel(`student-orders-${studentId}`)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `student_id=eq.${studentId}` }, payload => onUpdate(payload.new))
    .subscribe()
}

export function removeChannel(channel) {
  if (channel) supabase.removeChannel(channel)
}
