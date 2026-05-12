import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { getBottlePrices, getMyVendorProfile, getOrdersByVendor, removeChannel, subscribeToVendorOrders, updateOrderStatus } from '../lib/db'

const VendorContext = createContext(null)

export function VendorProvider({ children }) {
  const [vendor, setVendor] = useState(null)
  const [prices, setPrices] = useState([])
  const [orders, setOrders] = useState([])
  const [newOrderIds, setNewOrderIds] = useState([])
  const [hasNewOrder, setHasNewOrder] = useState(false)
  const [loading, setLoading] = useState(true)

  async function refreshOrders(vendorId = vendor?.id) {
    if (!vendorId) return
    setOrders(await getOrdersByVendor(vendorId))
  }

  async function updateStatus(orderId, status) {
    await updateOrderStatus(orderId, status)
    setOrders(prev => prev.map(order => order.id === orderId ? { ...order, status } : order))
    if (status === 'confirmed') toast.success('Order confirmed')
    if (status === 'delivered') toast.success('Order delivered')
  }

  useEffect(() => {
    let channel
    let mounted = true
    async function load() {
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
      removeChannel(channel)
    }
  }, [])

  const value = useMemo(() => ({ vendor, prices, setPrices, orders, loading, refreshOrders, updateStatus, newOrderIds, hasNewOrder, clearNewOrder: () => setHasNewOrder(false) }), [vendor, prices, orders, loading, newOrderIds, hasNewOrder])
  return <VendorContext.Provider value={value}>{children}</VendorContext.Provider>
}

export function useVendor() {
  return useContext(VendorContext)
}
