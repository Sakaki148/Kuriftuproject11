import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Clock, CheckCircle, RefreshCw } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { fetchAllInventory } from '../../lib/staffService'

const ITEMS = [
  { name: 'Pool Chemicals', cat: 'Maintenance', stock: 8, max: 12, unit: 'kg', pct: 67, status: 'crit' },
  { name: 'Hand Soap', cat: 'Toiletries', stock: 5, max: 30, unit: 'bottles', pct: 17, status: 'crit' },
  { name: 'Bed Sheets (King)', cat: 'Linens', stock: 45, max: 40, unit: 'sets', pct: 75, status: 'low' },
  { name: 'Candles (Scented)', cat: 'Spa & Wellness', stock: 22, max: 20, unit: 'pieces', pct: 70, status: 'low' },
  { name: 'Bath Towels', cat: 'Linens', stock: 120, max: 80, unit: 'pieces', pct: 100, status: 'ok' },
  { name: 'Massage Oil (Lavender)', cat: 'Spa & Wellness', stock: 18, max: 10, unit: 'liters', pct: 100, status: 'ok' },
  { name: 'Coffee Beans (Ethiopian)', cat: 'Food & Beverage', stock: 25, max: 15, unit: 'kg', pct: 100, status: 'ok' },
  { name: 'Shampoo Bottles', cat: 'Toiletries', stock: 150, max: 100, unit: 'bottles', pct: 100, status: 'ok' },
  { name: 'Wine (Local)', cat: 'Beverage', stock: 36, max: 24, unit: 'bottles', pct: 100, status: 'ok' },
  { name: 'Teff Flour', cat: 'Food & Beverage', stock: 40, max: 20, unit: 'kg', pct: 100, status: 'ok' },
]

const DEPT_INVENTORY_MAP = {
  'front-desk': ['Printer Paper', 'Guest Notepads', 'Pens', 'Key Cards', 'Registration Forms', 'Hand Sanitizer'],
  'spa': ['Massage Oil', 'Towels', 'Scented Candles', 'Clean Sheets', 'Essential Oils', 'Spa Robes'],
  'restaurant': ['Coffee Beans', 'Tea Bags', 'Sugar', 'Milk', 'Napkins', 'Table Cloths', 'Candles'],
  'housekeeping': ['Bed Sheets', 'Pillowcases', 'Bath Towels', 'Hand Soaps', 'Shampoo', 'Toilet Paper', 'Cleaning Supplies'],
  'maintenance': ['Light Bulbs', 'Pool Chemicals', 'Batteries', 'Tools', 'Paint', 'Plumbing Supplies'],
  'security': ['Flashlights', 'Batteries', 'Radio Batteries', 'Visitor Logs'],
  'recreation': ['Pool Towels', 'Game Equipment', 'Activity Supplies', 'First Aid Supplies'],
}

const statusLabels = { crit: 'Critical', low: 'Low', ok: 'Adequate' }
const pillClass = { crit: 'pill-crit', low: 'pill-low', ok: 'pill-ok' }

function AnimatedStockBar({ pct, status }) {
  const [w, setW] = useState(0)
  useEffect(() => { setTimeout(() => setW(Math.min(pct, 100)), 200) }, [pct])
  return (
    <div style={{ width: 120 }}>
      <div className="stock-bar"><div className={`stock-fill ${status}`} style={{ width: `${w}%` }} /></div>
    </div>
  )
}

export default function InventoryManagement() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [activeDept, setActiveDept] = useState('all')
  const [recentUpdates, setRecentUpdates] = useState([])
  
  const DEPARTMENTS = [
    { key: 'all', label: 'All Departments' },
    { key: 'front-desk', label: 'Front Desk' },
    { key: 'spa', label: 'Spa & Wellness' },
    { key: 'restaurant', label: 'Restaurant' },
    { key: 'housekeeping', label: 'Housekeeping' },
    { key: 'maintenance', label: 'Maintenance' },
    { key: 'security', label: 'Security' },
    { key: 'recreation', label: 'Recreation' },
  ]

  const loadInventory = async () => {
    setLoading(true)
    try {
      const data = await fetchAllInventory()
      if (!data || data.length === 0) {
        setItems([])
      } else {
        const mapped = data.map(i => ({
          name: i.item || i.name,
          cat: i.category || i.cat,
          stock: i.current || i.stock || 0,
          max: (i.minimum || 10) * 2,
          unit: i.unit || 'pieces',
          pct: (i.minimum || 10) > 0 ? Math.round(((i.current || 0) / ((i.minimum || 10) * 2)) * 100) : 100,
          status: i.status === 'critical' ? 'crit' : i.status === 'low' ? 'low' : 'ok',
        }))
        setItems(mapped)
      }
      setLastUpdated(new Date())
    } catch (e) {
      console.error('Failed to load inventory:', e)
      setItems([])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadInventory()
    
    const interval = setInterval(loadInventory, 5000)
    const handleUpdate = () => {
      const prev = items.length
      loadInventory().then(() => {
        if (prev > 0) {
          setRecentUpdates(prev => [{
            time: new Date().toLocaleTimeString(),
            action: 'Inventory updated by staff'
          }, ...prev.slice(0, 4)])
        }
      })
    }
    window.addEventListener('inventory-updated', handleUpdate)
    
    return () => {
      clearInterval(interval)
      window.removeEventListener('inventory-updated', handleUpdate)
    }
  }, [])

  // Filter by department - with safety for empty items
  const filteredItems = items && items.length > 0 
    ? (activeDept === 'all' ? items : items.filter(i => i.cat === activeDept))
    : []
  
  const counts = { 
    crit: filteredItems.filter(i => i.status === 'crit').length, 
    low: filteredItems.filter(i => i.status === 'low').length, 
    ok: filteredItems.filter(i => i.status === 'ok').length 
  }

  return (
    <AdminLayout>
      <div style={{ marginBottom: 24 }}>
        <div className="page-tag">Operations</div>
        <h1 className="page-title">Inventory <em>Management</em></h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
          <div className="page-subtitle">Smart Supply Chain Tracking · {items.length} items</div>
          <button onClick={loadInventory} disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', background: 'none', border: '0.5px solid #E8E2D9', cursor: 'pointer', fontSize: 10, color: '#7A7268' }}>
            <RefreshCw size={12} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
            {loading ? 'Loading...' : 'Refresh'}
          </button>
          {lastUpdated && <span style={{ fontSize: 10, color: '#7A7268' }}>Updated: {lastUpdated.toLocaleTimeString()}</span>}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 24 }}>
        <motion.div style={{ background: '#fff', border: '0.5px solid #E8E2D9', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <AlertTriangle size={22} style={{ color: '#C0392B' }} />
          <div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 300, lineHeight: 1, color: '#C0392B' }}>{counts.crit}</div>
            <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A7268' }}>Critical Items</div>
          </div>
        </motion.div>
        <motion.div style={{ background: '#fff', border: '0.5px solid #E8E2D9', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Clock size={22} style={{ color: '#D4822A' }} />
          <div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 300, lineHeight: 1, color: '#D4822A' }}>{counts.low}</div>
            <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A7268' }}>Low Stock</div>
          </div>
        </motion.div>
        <motion.div style={{ background: '#fff', border: '0.5px solid #E8E2D9', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <CheckCircle size={22} style={{ color: '#2E7D52' }} />
          <div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 300, lineHeight: 1, color: '#2E7D52' }}>{counts.ok}</div>
            <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A7268' }}>Adequate</div>
          </div>
        </motion.div>
      </div>

      {/* Department Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {DEPARTMENTS.map(dept => (
          <button
            key={dept.key}
            onClick={() => setActiveDept(dept.key)}
            style={{
              padding: '6px 12px',
              background: activeDept === dept.key ? '#B8965A' : 'transparent',
              border: activeDept === dept.key ? 'none' : '0.5px solid #E8E2D9',
              color: activeDept === dept.key ? '#1A1714' : '#7A7268',
              cursor: 'pointer',
              fontSize: 11,
              fontFamily: "'Jost', sans-serif",
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
            }}
          >
            {dept.label}
          </button>
        ))}
      </div>

      {/* Recent Updates */}
      {recentUpdates.length > 0 && (
        <div style={{ marginBottom: 16, padding: '10px 14px', background: 'rgba(46,125,82,0.08)', borderLeft: '3px solid #2E7D52', fontSize: 11, color: '#2E7D52' }}>
          <strong>Live:</strong> {recentUpdates[0].time} - {recentUpdates[0].action}
        </div>
      )}

      {/* Table */}
      <motion.div className="inv-table-wrap" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <table className="inv-table">
          <thead>
            <tr><th>Item</th><th>Category</th><th>Stock</th><th>Level</th><th>Status</th></tr>
          </thead>
          <tbody>
            {filteredItems.length > 0 ? filteredItems.map((item, i) => (
              <tr key={i}>
                <td><div style={{ fontWeight: 400 }}>{item.name}</div></td>
                <td><div style={{ fontSize: 11, color: '#7A7268' }}>{item.cat}</div></td>
                <td>
                  <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontWeight: 300 }}>{item.stock}</span>
                  <span style={{ fontSize: 11, color: '#7A7268' }}> / {item.max} {item.unit}</span>
                </td>
                <td><AnimatedStockBar pct={item.pct} status={item.status} /></td>
                <td><span className={`status-pill ${pillClass[item.status]}`}>{statusLabels[item.status]}</span></td>
              </tr>
            )) : ITEMS.slice(0, 5).map((item, i) => (
              <tr key={i + 'fallback'}>
                <td><div style={{ fontWeight: 400 }}>{item.name}</div></td>
                <td><div style={{ fontSize: 11, color: '#7A7268' }}>{item.cat}</div></td>
                <td><span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontWeight: 300 }}>{item.stock}</span></td>
                <td><AnimatedStockBar pct={item.pct} status={item.status} /></td>
                <td><span className={`status-pill ${pillClass[item.status]}`}>{statusLabels[item.status]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </AdminLayout>
  )
}
