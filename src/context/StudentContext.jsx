import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { getActiveVendor, getBottlePrices, getMyStudentProfile, getOrdersByStudent, placeOrder as insertOrder, removeChannel, subscribeToStudentOrders } from '../lib/db'

const StudentContext = createContext(null)

export function StudentProvider({ children }) {
  const [student, setStudent] = useState(null)
  const [vendor, setVendor] = useState(null)
  const [prices, setPrices] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  async function placeOrder(order) {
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
    async function load() {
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
      removeChannel(channel)
    }
  }, [])

  const value = useMemo(() => ({ student, vendor, prices, orders, loading, placeOrder }), [student, vendor, prices, orders, loading])
  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>
}

export function useStudent() {
  return useContext(StudentContext)
}
