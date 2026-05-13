export const demoVendor = {
  id: 'demo-vendor',
  user_id: 'demo-user-vendor',
  name: 'AquaFill Block A',
  phone: '+254712345678',
  email: 'vendor@aquafill.demo',
  location: 'Block A ground floor',
  description: 'Fast water refills for the residence.',
  is_active: true,
}

export const demoStudent = {
  id: 'demo-student',
  user_id: 'demo-user-student',
  name: 'Demo Student',
  phone: '+254701234567',
  room_number: 'B12',
}

export const demoPrices = [
  { id: 'demo-5l', vendor_id: demoVendor.id, size_label: '5L', size_litres: 5, price_ksh: 30, is_available: true, updated_at: new Date().toISOString(), iconName: 'water_drop' },
  { id: 'demo-10l', vendor_id: demoVendor.id, size_label: '10L', size_litres: 10, price_ksh: 50, is_available: true, updated_at: new Date().toISOString(), iconName: 'opacity' },
  { id: 'demo-20l', vendor_id: demoVendor.id, size_label: '20L', size_litres: 20, price_ksh: 90, is_available: true, updated_at: new Date().toISOString(), iconName: 'local_drink' },
  { id: 'demo-30l', vendor_id: demoVendor.id, size_label: '30L', size_litres: 30, price_ksh: 130, is_available: true, updated_at: new Date().toISOString(), iconName: 'propane_tank' },
]

export const demoOrders = [
  {
    id: 'demo-order-1001',
    student_id: demoStudent.id,
    vendor_id: demoVendor.id,
    bottle_price_id: 'demo-20l',
    size_label: '20L',
    size_litres: 20,
    price_ksh: 90,
    quantity: 2,
    total_ksh: 180,
    status: 'pending',
    delivery_notes: 'Please call when you arrive.',
    created_at: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    students: demoStudent,
    vendors: demoVendor,
  },
  {
    id: 'demo-order-1000',
    student_id: demoStudent.id,
    vendor_id: demoVendor.id,
    bottle_price_id: 'demo-10l',
    size_label: '10L',
    size_litres: 10,
    price_ksh: 50,
    quantity: 1,
    total_ksh: 50,
    status: 'delivered',
    delivery_notes: '',
    created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    students: demoStudent,
    vendors: demoVendor,
  },
]

const readJson = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback
  } catch {
    return fallback
  }
}

const writeJson = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value))
}

export function getDemoPrices() {
  return readJson('aquafill-demo-prices', demoPrices)
}

export function saveDemoPrices(prices) {
  const stamped = prices.map(price => ({ ...price, updated_at: new Date().toISOString() }))
  writeJson('aquafill-demo-prices', stamped)
  return stamped
}

export function getDemoOrders() {
  return readJson('aquafill-demo-orders', demoOrders)
}

export function saveDemoOrders(orders) {
  writeJson('aquafill-demo-orders', orders)
  window.dispatchEvent(new CustomEvent('aquafill-demo-orders', { detail: orders }))
  return orders
}

export function getDemoRole() {
  return localStorage.getItem('aquafill-demo-role')
}

export function isDemoSession() {
  return Boolean(getDemoRole())
}

export function makeDemoSession(role) {
  return {
    access_token: `demo-${role}`,
    user: {
      id: `demo-user-${role}`,
      phone: role === 'vendor' ? demoVendor.phone : demoStudent.phone,
      email: `${role}@aquafill.demo`,
      app_metadata: {},
      user_metadata: { demo: true },
    },
  }
}

export function signInDemo(role) {
  localStorage.setItem('aquafill-demo-role', role)
  localStorage.setItem('aquafill-role', role)
  window.dispatchEvent(new Event('aquafill-demo-auth'))
}

export function signOutDemo() {
  localStorage.removeItem('aquafill-demo-role')
  localStorage.removeItem('aquafill-role')
  window.dispatchEvent(new Event('aquafill-demo-auth'))
}
