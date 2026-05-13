import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { getActiveVendor, getBottlePrices, getMyStudentProfile, getOrdersByStudent, placeOrder as insertOrder, removeChannel, subscribeToStudentOrders } from '../lib/db'
import { demoStudent, demoVendor, getDemoOrders, getDemoPrices, isDemoSession, saveDemoOrders } from '../lib/demo'

const StudentContext = createContext(null)

export function StudentProvider({ children }) {
  const [student, setStudent] = useState(null)
  const [vendor, setVendor] = useState(null)
  const [prices, setPrices] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  async function placeOrder(order) {
    if (isDemoSession()) {
      const saved = {
        ...order,
        id: `demo-order-${Date.now()}`,
        status: 'pending',
        total_ksh: Number(order.price_ksh) * Number(order.quantity),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        vendors: demoVendor,
      }
      setOrders(prev => saveDemoOrders([saved, ...prev]))
      toast.success('Order placed')
      return saved
    }
    const temp = { ...order, id: `temp-${Date.now()}`, status: 'pending', created_at: new Date().toISOString(), vendors: vendor }
    setOrders(prev => [temp, ...prev])
    try {
      const saved = await insertOrder(order)
      setOrders(prev => [saved, ...prev.filter(item => item.id !== temp.id)])
      toast.success('Order placed')
      return saved
    } catch (error) {
      setOrders(prev => prev.filter(item => item.id !== temp.id))
      throw error
    }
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
        setStudent(demoStudent)
        setVendor(demoVendor)
        setPrices(getDemoPrices())
        setOrders(getDemoOrders())
        setLoading(false)
        window.addEventListener('aquafill-demo-orders', syncDemoOrders)
        return
      }
      const myStudent = await getMyStudentProfile()
      if (!mounted) return
      setStudent(myStudent)
      const activeVendor = await getActiveVendor()
      if (!mounted) return
      setVendor(activeVendor)
      const [nextPrices, nextOrders] = await Promise.all([
        activeVendor ? getBottlePrices(activeVendor.id) : Promise.resolve([]),
        myStudent ? getOrdersByStudent(myStudent.id) : Promise.resolve([]),
      ])
      if (!mounted) return
      setPrices(nextPrices)
      setOrders(nextOrders)
      if (myStudent) {
        channel = subscribeToStudentOrders(myStudent.id, order => {
          setOrders(prev => prev.map(item => item.id === order.id ? { ...item, ...order } : item))
          if (order.status === 'confirmed') toast.success('Your order has been confirmed')
          if (order.status === 'delivered') toast.success('Your water has been delivered')
        })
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

  const value = useMemo(() => ({ student, vendor, prices, orders, loading, placeOrder }), [student, vendor, prices, orders, loading])
  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>
}

export function useStudent() {
  return useContext(StudentContext)
}
