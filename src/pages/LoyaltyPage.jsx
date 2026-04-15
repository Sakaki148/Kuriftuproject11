import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, Gift, Coffee, Bed, Trophy, Lock, Unlock, RefreshCw, Plus, Wallet, Award, Sparkles, TrendingUp, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import {
  getUserLoyalty,
  initUserLoyalty,
  addLoyaltyPoints,
  redeemLoyaltyPoints,
  getTierPerks,
  getPointsToNextTier,
  POINTS_CONFIG,
  hydrateLoyaltyFromSupabase,
  REWARD_CATALOG,
} from '../lib/loyaltyService'
import { fetchGroqPersonalizedOffers } from '../lib/groqOffers'

const GOLD = '#B8965A'
const TIER_COLORS = {
  bronze: '#CD7F32',
  silver: '#C0C0C0',
  gold: GOLD,
  platinum: '#A8A8A8',
}
const TIER_BG = {
  bronze: 'rgba(205,127,50,0.15)',
  silver: 'rgba(192,192,192,0.15)',
  gold: 'rgba(184,150,90,0.2)',
  platinum: 'rgba(168,168,168,0.15)',
}

const TIER_LADDER_MAX = POINTS_CONFIG.tiers.platinum.min

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
}

export default function LoyaltyPage() {
  const [user, setUser] = useState(null)
  const [loyalty, setLoyalty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [transType, setTransType] = useState('purchase')
  const [itemName, setItemName] = useState('')
  const [amount, setAmount] = useState('')
  const [adding, setAdding] = useState(false)
  const [offers, setOffers] = useState([])
  const [generating, setGenerating] = useState(false)
  const [offerError, setOfferError] = useState(null)
  const [redeemingId, setRedeemingId] = useState(null)

  const runGenerateOffers = useCallback(async (loyaltyData, profile) => {
    setOfferError(null)
    const ai = await fetchGroqPersonalizedOffers({
      displayName: profile?.full_name || profile?.email || 'Guest',
      tier: loyaltyData?.tier || 'bronze',
      tierPoints: loyaltyData?.tierPoints ?? 0,
      balancePoints: loyaltyData?.balancePoints ?? 0,
      transactions: loyaltyData?.transactions || [],
    })
    if (ai && ai.length) {
      setOffers(ai.map((o) => ({ title: o.title, desc: o.desc, discount: o.discount, expires: o.expires, reason: o.reason })))
      return
    }
    setOffers([])
    if (!import.meta.env.VITE_GROQ_API_KEY) {
      setOfferError('Add the AI key in your environment to load personalized offers.')
    } else {
      setOfferError('Personalized offers could not be generated right now. Try Refresh in a moment.')
    }
  }, [])

  const loadUser = useCallback(async () => {
    setLoading(true)
    if (!supabase) {
      setLoading(false)
      return
    }
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.user) {
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', session.user.id).single()
      if (profile) {
        setUser(profile)
        await hydrateLoyaltyFromSupabase(profile.id, profile.full_name || profile.email, profile.email)
        let loyaltyData = getUserLoyalty(profile.id)
        if (!loyaltyData) {
          loyaltyData = initUserLoyalty(profile.id, profile.full_name || profile.email)
        }
        setLoyalty(loyaltyData)
        await runGenerateOffers(loyaltyData, profile)
      }
    }
    setLoading(false)
  }, [runGenerateOffers])

  useEffect(() => {
    loadUser()
  }, [loadUser])

  useEffect(() => {
    const onLoyalty = () => {
      if (user?.id) {
        const d = getUserLoyalty(user.id)
        if (d) setLoyalty(d)
      }
    }
    window.addEventListener('loyalty-updated', onLoyalty)
    return () => window.removeEventListener('loyalty-updated', onLoyalty)
  }, [user?.id])

  const handleAddTransaction = async () => {
    if (!amount || !user) return
    setAdding(true)
    const amountNum = parseFloat(amount)
    const result = await addLoyaltyPoints(
      user.id,
      transType,
      itemName || (transType === 'purchase' ? 'Merchandise' : 'Hotel stay'),
      amountNum,
    )
    if (result) {
      setLoyalty(result)
      setShowAddModal(false)
      setItemName('')
      setAmount('')
    }
    setAdding(false)
  }

  const handleRedeem = async (item) => {
    if (!user) return
    setRedeemingId(item.id)
    const res = await redeemLoyaltyPoints(user.id, item.id, item.name, item.pointsCost)
    setRedeemingId(null)
    if (res.ok) setLoyalty(res.loyalty)
  }

  const refreshOffers = async () => {
    if (!loyalty || !user || !supabase) return
    setGenerating(true)
    setOfferError(null)
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    await runGenerateOffers(loyalty, profile)
    setGenerating(false)
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#1A1714', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} style={{ width: 32, height: 32, border: `2px solid ${GOLD}`, borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 16px' }} />
          <div style={{ color: GOLD, fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase' }}>Loading...</div>
        </div>
      </div>
    )
  }

  const tier = loyalty?.tier || 'bronze'
  const tierPoints = loyalty?.tierPoints ?? 0
  const balancePoints = loyalty?.balancePoints ?? 0
  const { points: pointsToNext, nextTier, progress } = getPointsToNextTier(tierPoints)
  const perks = getTierPerks(tier)

  return (
    <div style={{ minHeight: '100vh', background: '#F5F1EA' }}>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      <div style={{ background: '#1A1714', padding: '20px 32px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: GOLD }}>Kuriftu Rewards</div>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 300, color: '#fff', margin: '4px 0 0' }}>My <em style={{ color: GOLD }}>Rewards</em></h1>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <Link to="/dashboard" style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>← Account</Link>
              <motion.button whileHover={{ scale: 1.02 }} onClick={() => setShowAddModal(true)}
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: GOLD, border: 'none', cursor: 'pointer', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 500 }}>
                <Plus size={14} /> Utilize Our Services
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '28px 24px' }}>
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          style={{ background: '#fff', padding: '28px 32px', marginBottom: 20, border: '0.5px solid #E8E2D9', borderRadius: 16 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, alignItems: 'flex-start' }}>
            <motion.div variants={cardVariants}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <motion.div 
                  animate={{ rotate: [0, 15, -5, 0] }}
                  transition={{ duration: 3, repeat: Infinity, repeatDelay: 4 }}
                >
                  <Award size={20} color={GOLD} />
                </motion.div>
                <div style={{ fontSize: 10, letterSpacing: '0.25em', textTransform: 'uppercase', color: '#7A7268' }}>Tier Points (Lifetime)</div>
              </div>
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 52, fontWeight: 300, color: '#1A1714', lineHeight: 1 }}
              >
                {tierPoints.toLocaleString()}
              </motion.div>
              <div style={{ fontSize: 11, color: '#7A7268', marginTop: 8, padding: '8px 12px', background: '#F5F1EA', borderRadius: 6, display: 'inline-block' }}>
                Never decreases — determines your Bronze → Platinum status
              </div>
            </motion.div>
            
            <motion.div variants={cardVariants}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <motion.div 
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Wallet size={20} color="#2E7D52" />
                </motion.div>
                <div style={{ fontSize: 10, letterSpacing: '0.25em', textTransform: 'uppercase', color: '#7A7268' }}>Balance (Redeem)</div>
              </div>
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 52, fontWeight: 300, color: '#1A1714', lineHeight: 1 }}
              >
                {balancePoints.toLocaleString()}
              </motion.div>
              <div style={{ fontSize: 11, color: '#7A7268', marginTop: 8, padding: '8px 12px', background: '#F5F1EA', borderRadius: 6, display: 'inline-block' }}>
                Use for free nights, spa treatments & dining discounts
              </div>
            </motion.div>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            style={{ marginTop: 32, paddingTop: 28, borderTop: '0.5px solid #E8E2D9', textAlign: 'center' }}
          >
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              style={{ fontSize: 11, letterSpacing: '0.3em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 18 }}
            >
              Current Status
            </motion.div>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5, type: "spring", stiffness: 150 }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 20,
                padding: '28px 48px',
                background: `linear-gradient(135deg, ${TIER_BG[tier]} 0%, rgba(0,0,0,0.03) 100%)`,
                borderRadius: 20,
                border: `3px solid ${TIER_COLORS[tier]}`,
                boxShadow: `0 12px 40px ${TIER_COLORS[tier]}30, inset 0 1px 0 rgba(255,255,255,0.5)`,
              }}
            >
              <motion.div
                animate={{ rotate: [0, 8, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity, repeatDelay: 3 }}
              >
                <Trophy size={56} color={TIER_COLORS[tier]} strokeWidth={1.2} />
              </motion.div>
              <span style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: 52,
                fontWeight: 400,
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                color: TIER_COLORS[tier],
                lineHeight: 1,
              }}>
                {tier}
              </span>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              style={{ fontSize: 15, color: '#7A7268', marginTop: 16, fontWeight: 500 }}
            >
              {POINTS_CONFIG.tiers[tier]?.discount}% member discount on all eligible bookings
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            style={{ marginTop: 32 }}
          >
            <div style={{ fontSize: 10, letterSpacing: '0.25em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 16 }}>Your Tier Journey</div>
            <div style={{ position: 'relative', height: 24, borderRadius: 16, background: '#E8E2D9', overflow: 'visible' }}>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (tierPoints / TIER_LADDER_MAX) * 100)}%` }}
                transition={{ delay: 0.8, duration: 1, ease: "easeOut" }}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  background: `linear-gradient(90deg, ${TIER_COLORS[tier]}88 0%, ${TIER_COLORS[tier]} 100%)`,
                  borderRadius: '16px 0 0 16px',
                }}
              />
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 1, type: "spring" }}
                style={{
                  position: 'absolute',
                  left: `${Math.min(100, (Math.min(tierPoints, TIER_LADDER_MAX) / TIER_LADDER_MAX) * 100)}%`,
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: '#fff',
                  border: `4px solid ${TIER_COLORS[tier]}`,
                  boxShadow: `0 4px 20px ${TIER_COLORS[tier]}40`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Trophy size={16} color={TIER_COLORS[tier]} />
              </motion.div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, fontSize: 12, color: '#7A7268', fontWeight: 600 }}>
              <span>0</span>
              <span>500</span>
              <span>1.5k</span>
              <span>4k+</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 11, fontWeight: 600 }}>
              {(['bronze', 'silver', 'gold', 'platinum']).map((t) => (
                <span key={t} style={{ color: tier === t ? TIER_COLORS[t] : '#B8B0A4', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t}</span>
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={TIER_LADDER_MAX}
              value={Math.min(tierPoints, TIER_LADDER_MAX)}
              onChange={() => {}}
              aria-label="Tier points on ladder"
              tabIndex={-1}
              style={{
                width: '100%',
                marginTop: 18,
                height: 14,
                cursor: 'default',
                pointerEvents: 'none',
                accentColor: TIER_COLORS[tier],
              }}
            />
          </motion.div>

          {nextTier && (
            <div style={{ marginTop: 24, paddingTop: 20, borderTop: '0.5px solid #E8E2D9' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                <div style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7A7268' }}>Progress to {nextTier}</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: TIER_COLORS[nextTier] }}>{pointsToNext.toLocaleString()} tier pts to go</div>
              </div>
              <div style={{ width: '100%', height: 14, background: '#E8E2D9', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ width: `${progress}%`, height: '100%', background: TIER_COLORS[nextTier], transition: 'width 0.4s' }} />
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(progress)}
                onChange={() => {}}
                aria-label="Progress toward next tier"
                tabIndex={-1}
                style={{
                  width: '100%',
                  marginTop: 12,
                  height: 12,
                  cursor: 'default',
                  pointerEvents: 'none',
                  accentColor: TIER_COLORS[nextTier],
                }}
              />
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} style={{ background: '#fff', padding: '24px 28px', marginBottom: 20, border: '0.5px solid #E8E2D9' }}>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 400, margin: '0 0 8px' }}>Redeem <em style={{ color: GOLD }}>at the hotel</em></h2>
          <p style={{ fontSize: 12, color: '#7A7268', marginBottom: 16 }}>Use balance points only — tier points stay the same.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {REWARD_CATALOG.map((item) => (
              <div key={item.id} style={{ padding: 14, border: '0.5px solid #E8E2D9', background: '#FAF8F4' }}>
                <div style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: GOLD, marginBottom: 4 }}>{item.category}</div>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>{item.name}</div>
                <div style={{ fontSize: 12, color: '#7A7268', marginBottom: 10 }}>{item.pointsCost.toLocaleString()} pts</div>
                <button
                  type="button"
                  onClick={() => handleRedeem(item)}
                  disabled={!user || balancePoints < item.pointsCost || redeemingId === item.id}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    fontSize: 10,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    border: 'none',
                    cursor: balancePoints >= item.pointsCost && user ? 'pointer' : 'not-allowed',
                    background: balancePoints >= item.pointsCost ? GOLD : '#E8E2D9',
                    color: '#1A1714',
                    fontWeight: 500,
                  }}
                >
                  {redeemingId === item.id ? '…' : 'Redeem'}
                </button>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ background: '#fff', padding: '24px 28px', marginBottom: 20, border: '0.5px solid #E8E2D9' }}>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 400, margin: '0 0 20px' }}>Your <em style={{ color: GOLD }}>Perks</em></h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            {perks.map((perk, i) => (
              <div key={i} style={{
                padding: 18,
                background: perk.unlocked ? TIER_BG[perk.tier] : 'rgba(0,0,0,0.03)',
                border: `2px solid ${perk.unlocked ? TIER_COLORS[perk.tier] : '#E8E2D9'}`,
                opacity: perk.unlocked ? 1 : 0.5,
                borderRadius: 8,
              }}>
                <div style={{
                  fontSize: 20,
                  fontWeight: 600,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: TIER_COLORS[perk.tier],
                  marginBottom: 10,
                  fontFamily: "'Cormorant Garamond', serif",
                }}>
                  {POINTS_CONFIG.tiers[perk.tier]?.name || perk.tier}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  {perk.unlocked ? <Unlock size={16} style={{ color: TIER_COLORS[perk.tier] }} /> : <Lock size={16} style={{ color: '#7A7268' }} />}
                  <span style={{ fontSize: 14, fontWeight: 600, color: '#1A1714' }}>{perk.name}</span>
                </div>
                <div style={{ fontSize: 12, color: '#7A7268', lineHeight: 1.5 }}>{perk.desc}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={{ background: '#fff', padding: '24px 28px', marginBottom: 20, border: '0.5px solid #E8E2D9' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} color={GOLD} />
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 400, margin: 0 }}>Personalized <em style={{ color: GOLD }}>Offers</em></h2>
            </div>
            <button type="button" onClick={refreshOffers} disabled={generating} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', background: 'none', border: '0.5px solid #E8E2D9', cursor: 'pointer', fontSize: 10, color: '#7A7268' }}>
              <RefreshCw size={12} style={{ animation: generating ? 'spin 1s linear infinite' : 'none' }} />
              {generating ? 'Generating…' : 'Refresh offers (Kuriftu AI)'}
            </button>
          </div>
          {offerError && <div style={{ fontSize: 11, color: '#B8860B', marginBottom: 12 }}>{offerError}</div>}
          {offers.length === 0 && !offerError && (
            <div style={{ fontSize: 12, color: '#7A7268', marginBottom: 12 }}>Loading personalized offers…</div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
            {offers.map((offer, i) => (
              <div key={i} style={{ padding: 16, background: 'rgba(184,150,90,0.08)', border: `1px solid ${GOLD}`, textAlign: 'left' }}>
                <Gift size={20} style={{ color: GOLD, marginBottom: 8 }} />
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>{offer.title}</div>
                <div style={{ fontSize: 11, color: '#7A7268' }}>{offer.desc}</div>
                {offer.reason && <div style={{ fontSize: 10, color: GOLD, marginTop: 8, fontStyle: 'italic' }}>{offer.reason}</div>}
                <div style={{ fontSize: 14, fontWeight: 600, color: '#2E7D52', marginTop: 8 }}>{offer.discount}% OFF</div>
                <div style={{ fontSize: 10, color: '#7A7268', marginTop: 4 }}>Expires: {offer.expires}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ background: '#fff', padding: '24px 28px', border: '0.5px solid #E8E2D9' }}>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 400, margin: '0 0 20px' }}>Recent <em style={{ color: GOLD }}>Activity</em></h2>
          {(!loyalty?.transactions || loyalty.transactions.length === 0) ? (
            <div style={{ padding: 20, textAlign: 'center', color: '#7A7268' }}>No activity yet. Book a stay, log a purchase, or redeem a reward.</div>
          ) : (
            <div>
              {loyalty.transactions.slice(0, 12).map((tx, i, arr) => (
                <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: i < arr.length - 1 ? '0.5px solid #E8E2D9' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {tx.type === 'booking' ? <Bed size={16} style={{ color: GOLD }} /> : tx.type === 'redemption' ? <Star size={16} style={{ color: '#7A7268' }} /> : <Coffee size={16} style={{ color: '#7A7268' }} />}
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{tx.itemName}</div>
                      <div style={{ fontSize: 11, color: '#7A7268' }}>{new Date(tx.createdAt).toLocaleDateString()} · {tx.type}</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: tx.pointsChange < 0 ? '#C62828' : '#2E7D52' }}>
                      {tx.pointsChange > 0 ? '+' : ''}{tx.pointsEarned ?? tx.pointsChange} pts
                    </div>
                    {tx.amountSpent != null && <div style={{ fontSize: 11, color: '#7A7268' }}>ETB {tx.amountSpent.toLocaleString()}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
          onClick={() => setShowAddModal(false)}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ background: '#fff', padding: '28px', width: 360 }}
            onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 400, margin: '0 0 20px' }}>Utilize our services</h2>
            <p style={{ fontSize: 11, color: '#7A7268', marginBottom: 16 }}>Record on-property dining, retail, or spa spend to earn tier and balance points—same as when you reserve a stay.</p>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A7268', display: 'block', marginBottom: 4 }}>Type</label>
              <select value={transType} onChange={e => setTransType(e.target.value)} style={{ width: '100%', padding: '12px 14px', border: '0.5px solid #E8E2D9', fontSize: 13 }}>
                <option value="purchase">Purchase</option>
                <option value="booking">Hotel booking</option>
              </select>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A7268', display: 'block', marginBottom: 4 }}>Item / room</label>
              <input value={itemName} onChange={e => setItemName(e.target.value)} placeholder={transType === 'purchase' ? 'Coffee, lunch, etc.' : 'Suite name, etc.'}
                style={{ width: '100%', padding: '12px 14px', border: '0.5px solid #E8E2D9', fontSize: 13, boxSizing: 'border-box' }} />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A7268', display: 'block', marginBottom: 4 }}>Amount (ETB)</label>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00"
                style={{ width: '100%', padding: '12px 14px', border: '0.5px solid #E8E2D9', fontSize: 13, boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" onClick={() => setShowAddModal(false)} style={{ flex: 1, padding: 12, background: 'none', border: '0.5px solid #E8E2D9', cursor: 'pointer', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Cancel
              </button>
              <motion.button whileHover={{ scale: 1.02 }} onClick={handleAddTransaction} disabled={adding || !amount}
                style={{ flex: 1, padding: 12, background: adding ? '#E8E2D9' : GOLD, border: 'none', cursor: adding ? 'wait' : 'pointer', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500 }}>
                {adding ? 'Adding...' : 'Apply & earn points'}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
