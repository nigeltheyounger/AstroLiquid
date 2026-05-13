import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { getBottlePrices, getMyVendorProfile, getOrdersByVendor, removeChannel, subscribeToVendorOrders, updateOrderStatus } from '../lib/db'
import { demoVendor, getDemoOrders, getDemoPrices, isDemoSession, saveDemoOrders } from '../lib/demo'

const VendorContext = createContext(null)

export function VendorProvider({ children }) {
  const [vendor, setVendor] = useState(null)
  const [prices, setPrices] = useState([])
  const [orders, setOrders] = useState([])
  const [newOrderIds, setNewOrderIds] = useState([])
  const [hasNewOrder, setHasNewOrder] = useState(false)
  const [loading, setLoading] = useState(true)

  async function refreshOrders(vendorId = vendor?.id) {
    if (isDemoSession()) return
    if (!vendorId) return
    setOrders(await getOrdersByVendor(vendorId))
  }

  async function updateStatus(orderId, status) {
    if (isDemoSession()) {
      setOrders(prev => saveDemoOrders(prev.map(order => order.id === orderId ? { ...order, status, updated_at: new Date().toISOString() } : order)))
      if (status === 'confirmed') toast.success('Order confirmed')
      if (status === 'delivered') toast.success('Order delivered')
      return
    }
    await updateOrderStatus(orderId, status)
    setOrders(prev => prev.map(order => order.id === orderId ? { ...order, status } : order))
    if (status === 'confirmed') toast.success('Order confirmed')
    if (status === 'delivered') toast.success('Order delivered')
  }

  useEffect(() => {
    let channel
    let mounted = true
    const syncDemoOrders = event => {
      if (!isDemoSession()) return
      setOrders(event.detail || getDemoOrders())
    }
    async function load() {
      if (isDemoSession()) {
        setVendor(demoVendor)
        setPrices(getDemoPrices())
        setOrders(getDemoOrders())
        setLoading(false)
        window.addEventListener('aquafill-demo-orders', syncDemoOrders)
        return
      }
      const myVendor = await getMyVendorProfile()
      if (!mounted) return
      setVendor(myVendor)
      if (myVendor) {
        const [nextPrices, nextOrders] = await Promise.all([getBottlePrices(myVendor.id), getOrdersByVendor(myVendor.id)])
        if (!mounted) return
        setPrices(nextPrices)
        setOrders(nextOrders)
        channel = subscribeToVendorOrders(
          myVendor.id,
          order => {
            setOrders(prev => [order, ...prev.filter(item => item.id !== order.id)])
            setNewOrderIds(prev => [order.id, ...prev])
            setHasNewOrder(true)
          },
          order => setOrders(prev => prev.map(item => item.id === order.id ? { ...item, ...order } : item)),
        )
      }
      setLoading(false)
    }
    load()
    return () => {
      mounted = false
      window.removeEventListener('aquafill-demo-orders', syncDemoOrders)
      removeChannel(channel)
    }
  }, [])

  const value = useMemo(() => ({ vendor, prices, setPrices, orders, loading, refreshOrders, updateStatus, newOrderIds, hasNewOrder, clearNewOrder: () => setHasNewOrder(false) }), [vendor, prices, orders, loading, newOrderIds, hasNewOrder])
  return <VendorContext.Provider value={value}>{children}</VendorContext.Provider>
}

export function useVendor() {
  return useContext(VendorContext)
}
