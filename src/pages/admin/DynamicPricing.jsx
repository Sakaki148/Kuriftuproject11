import { useState } from 'react'
import { motion } from 'framer-motion'
import { Sun, ArrowRight } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import AdminLayout from '../../components/AdminLayout'

const GOLD = '#B8965A'
const GOLD_PALE = '#F5EDD8'

const priceData = [
  { name: 'V-101', current: 8500, optimized: 9200 },
  { name: 'V-102', current: 8500, optimized: 9400 },
  { name: 'V-103', current: 9000, optimized: 9800 },
  { name: 'V-201', current: 12000, optimized: 13500 },
  { name: 'V-202', current: 12500, optimized: 13000 },
  { name: 'V-104', current: 8500, optimized: 9100 },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: '#fff', border: '0.5px solid #E8E2D9', padding: '10px 14px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <p style={{ fontSize: 10, color: '#7A7268', marginBottom: 4 }}>{label}</p>
        {payload.map((e, i) => (
          <p key={i} style={{ fontSize: 12, color: i === 0 ? '#7A7268' : GOLD }}>
            {e.name}: ETB {e.value?.toLocaleString()}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function DynamicPricing() {
  const [optimizing, setOptimizing] = useState(false)

  return (
    <AdminLayout>
      <div style={{ marginBottom: 24 }}>
        <div className="page-tag">Revenue</div>
        <h1 className="page-title">Dynamic <em>Pricing</em></h1>
        <div className="page-subtitle">AI-Powered Revenue Optimization</div>
      </div>

      <div className="ai-banner">
        <div className="ai-banner-left">
          <div className="ai-icon"><Sun size={18} style={{ color: '#B8965A' }} /></div>
          <div>
            <div className="ai-banner-title">AI Pricing Engine</div>
            <div className="ai-banner-desc">Generate optimal pricing based on demand, seasonality, events, and competitor analysis.</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <select className="select-styled"><option>Current Season</option><option>Peak Season</option><option>Off Season</option></select>
          <button className="btn-gold-db" onClick={() => { setOptimizing(true); setTimeout(() => setOptimizing(false), 2200) }} disabled={optimizing}>
            {optimizing ? '⟳ Optimizing...' : <><ArrowRight size={13} /> Optimize Pricing</>}
          </button>
        </div>
      </div>

      <div className="pricing-grid">
        <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="card-title">Price Comparison — Current vs Optimized</div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priceData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
                <XAxis dataKey="name" tick={{ fill: '#7A7268', fontSize: 11, fontFamily: 'Jost' }} axisLine={false} />
                <YAxis tick={{ fill: '#7A7268', fontSize: 11, fontFamily: 'Jost' }} axisLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Jost', color: '#7A7268' }} />
                <Bar dataKey="current" fill={GOLD_PALE} radius={[2,2,0,0]} name="Current" />
                <Bar dataKey="optimized" fill={GOLD} radius={[2,2,0,0]} name="Optimized" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
        <motion.div style={{ background: '#fff', border: '0.5px solid #E8E2D9', padding: 20 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 16 }}>Current Rates</div>
          <div className="rate-item">
            <div className="rate-type">Deluxe</div>
            <div className="rate-name">Kuriftu Deluxe Suite</div>
            <div className="rate-price">ETB 8,500 <span className="rate-unit">/ night</span></div>
          </div>
          <div className="rate-item">
            <div className="rate-type">Family</div>
            <div className="rate-name">Kuriftu Family Suite</div>
            <div className="rate-price">ETB 12,000 <span className="rate-unit">/ night</span></div>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  )
}
