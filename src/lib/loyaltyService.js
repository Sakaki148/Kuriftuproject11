// ════════════════════════════════════
// LOYALTY: tier points (lifetime) + balance (redeemable)
// ════════════════════════════════════

import { supabase } from './supabase'

const POINTS_CONFIG = {
  purchases: 10,
  bookings: 50,
  bookingBonus: 5,
  tiers: {
    bronze: { min: 0, discount: 5, name: 'Bronze' },
    silver: { min: 500, discount: 10, name: 'Silver' },
    gold: { min: 1500, discount: 18, name: 'Gold' },
    platinum: { min: 4000, discount: 25, name: 'Platinum' },
  },
  perks: {
    bronze: [
      { name: 'Free Shipping', desc: 'Free delivery on merchandise orders', unlocked: true },
      { name: 'Birthday Bonus', desc: 'Extra points on your birthday', unlocked: true },
      { name: 'Member Newsletter', desc: 'Exclusive deals in your inbox', unlocked: true },
    ],
    silver: [
      { name: 'Priority Booking', desc: 'Book before general public', unlocked: true },
      { name: 'Room Upgrade', desc: 'Subject to availability upgrade', unlocked: true },
      { name: 'Dedicated Support', desc: 'Priority customer service', unlocked: true },
    ],
    gold: [
      { name: 'Lounge Access', desc: '2 visits per year', unlocked: true },
      { name: '3× Weekend Points', desc: '3x points on weekend bookings', unlocked: true },
      { name: 'Free Hotel Night', desc: 'One night annually', unlocked: true },
      { name: 'Account Manager', desc: 'Personal concierge', unlocked: true },
    ],
    platinum: [
      { name: 'Unlimited Lounge', desc: 'You + guest always', unlocked: true },
      { name: '5× Points', desc: '5x points always', unlocked: true },
      { name: '3 Free Nights', desc: 'Three hotel nights annually', unlocked: true },
      { name: 'Airport Transfer', desc: 'Complimentary transfer', unlocked: true },
      { name: 'Travel Insurance', desc: 'Free travel insurance', unlocked: true },
      { name: 'Points Never Expire', desc: 'No expiration ever', unlocked: true },
    ],
  },
}

/** Specialized hotel rewards — balance points only */
export const REWARD_CATALOG = [
  { id: 'coffee-pair', name: 'Artisan Coffee for Two', pointsCost: 120, category: 'Dining' },
  { id: 'wine', name: 'Premium Ethiopian Wine (bottle)', pointsCost: 350, category: 'Dining' },
  { id: 'spa-express', name: 'Express Spa Treatment (30 min)', pointsCost: 600, category: 'Spa' },
  { id: 'spa-full', name: 'Full Spa Ritual (90 min)', pointsCost: 1400, category: 'Spa' },
  { id: 'dinner-chef', name: 'Chef’s Table Dinner (2 guests)', pointsCost: 2200, category: 'Dining' },
  { id: 'late-checkout', name: 'Late Checkout (4pm)', pointsCost: 400, category: 'Stay' },
  { id: 'room-upgrade', name: 'One-Category Room Upgrade', pointsCost: 900, category: 'Stay' },
  { id: 'airport', name: 'Airport Transfer (one way)', pointsCost: 750, category: 'Stay' },
]

function calculateTier(tierPoints) {
  if (tierPoints >= POINTS_CONFIG.tiers.platinum.min) return 'platinum'
  if (tierPoints >= POINTS_CONFIG.tiers.gold.min) return 'gold'
  if (tierPoints >= POINTS_CONFIG.tiers.silver.min) return 'silver'
  return 'bronze'
}

function calculateDiscount(tier) {
  return POINTS_CONFIG.tiers[tier]?.discount || 5
}

function calculatePoints(type, amount) {
  if (type === 'purchase') {
    return Math.floor(amount / 100) * POINTS_CONFIG.purchases
  }
  if (type === 'booking') {
    return POINTS_CONFIG.bookings + Math.floor(amount / 100) * POINTS_CONFIG.bookingBonus
  }
  return 0
}

function getNextTier(currentTier) {
  const tiers = ['bronze', 'silver', 'gold', 'platinum']
  const idx = tiers.indexOf(currentTier)
  return idx < tiers.length - 1 ? tiers[idx + 1] : null
}

/** @returns {{ points: number, nextTier: string | null, progress: number }} */
function getPointsToNextTier(tierPoints) {
  const tier = calculateTier(tierPoints)
  if (tier === 'platinum') {
    return { points: 0, nextTier: null, progress: 100 }
  }
  const nextTier = getNextTier(tier)
  const currentMin = POINTS_CONFIG.tiers[tier].min
  const nextMin = POINTS_CONFIG.tiers[nextTier].min
  const span = nextMin - currentMin
  const into = tierPoints - currentMin
  const progress = span > 0 ? Math.min(100, Math.max(0, (into / span) * 100)) : 0
  return { points: Math.max(0, nextMin - tierPoints), nextTier, progress }
}

/** Demo accounts — tier points match table; balance is redeemable (slightly lower for realism). */
export const DEMO_LOYALTY_BY_EMAIL = {
  'mekdes@kuriftu.com': { tierPoints: 1850, balancePoints: 1680 },
  'tadesse@kuriftu.com': { tierPoints: 650, balancePoints: 580 },
  'selam@kuriftu.com': { tierPoints: 3200, balancePoints: 2920 },
  'dawit@kuriftu.com': { tierPoints: 150, balancePoints: 130 },
  'aster@kuriftu.com': { tierPoints: 4200, balancePoints: 3950 },
}

/**
 * When the signed-in email matches a demo profile, apply fixed tier & balance (for presentations).
 */
export function applyDemoLoyaltyIfEligible(userId, email, displayName) {
  if (!userId || !email) return null
  const key = email.trim().toLowerCase()
  const demo = DEMO_LOYALTY_BY_EMAIL[key]
  if (!demo) return null
  const loyalty = {
    userId,
    userName: displayName || key.split('@')[0],
    tierPoints: demo.tierPoints,
    balancePoints: demo.balancePoints,
    tier: calculateTier(demo.tierPoints),
    transactions: [],
    offers: [],
    createdAt: new Date().toISOString(),
    isDemoProfile: true,
    updatedAtSync: new Date().toISOString(),
  }
  setLocalLoyalty(loyalty)
  window.dispatchEvent(new Event('loyalty-updated'))
  return loyalty
}

const LOYALTY_STORAGE_KEY = 'kuriftu_loyalty'

function getLocalLoyalty() {
  try {
    const stored = localStorage.getItem(LOYALTY_STORAGE_KEY)
    return stored ? JSON.parse(stored) : null
  } catch {
    return null
  }
}

function setLocalLoyalty(data) {
  try {
    localStorage.setItem(LOYALTY_STORAGE_KEY, JSON.stringify(data))
  } catch {}
}

function migrateLegacy(loyalty) {
  if (!loyalty) return loyalty
  if (loyalty.tierPoints != null && loyalty.balancePoints != null) return loyalty
  const legacyTotal = loyalty.totalPoints ?? 0
  const legacyLife = loyalty.lifetimePoints ?? legacyTotal
  return {
    ...loyalty,
    tierPoints: legacyLife,
    balancePoints: loyalty.balancePoints ?? legacyTotal,
    totalPoints: undefined,
    lifetimePoints: undefined,
  }
}

async function fetchRemoteLoyalty(userId) {
  if (!supabase) return null
  try {
    const { data, error } = await supabase.from('user_loyalty').select('*').eq('user_id', userId).maybeSingle()
    if (error || !data) return null
    return data
  } catch {
    return null
  }
}

async function persistRemote(userId, row) {
  if (!supabase) return
  try {
    const payload = {
      user_id: userId,
      tier_points: row.tierPoints,
      balance_points: row.balancePoints,
      tier: row.tier,
      updated_at: new Date().toISOString(),
    }
    await supabase.from('user_loyalty').upsert(payload, { onConflict: 'user_id' })
  } catch (e) {
    console.warn('user_loyalty sync skipped:', e.message)
  }
}

async function insertRemoteTransaction(userId, type, itemName, amountSpent, pointsChange) {
  if (!supabase) return
  try {
    await supabase.from('user_loyalty_transactions').insert({
      user_id: userId,
      type,
      item_name: itemName,
      amount_spent: amountSpent,
      points_change: pointsChange,
    })
  } catch (e) {
    console.warn('user_loyalty_transactions insert skipped:', e.message)
  }
}

export function initUserLoyalty(userId, userName) {
  let existing = migrateLegacy(getLocalLoyalty())
  if (!existing || existing.userId !== userId) {
    const loyalty = {
      userId,
      userName,
      tierPoints: 0,
      balancePoints: 0,
      tier: 'bronze',
      transactions: [],
      offers: [],
      createdAt: new Date().toISOString(),
    }
    setLocalLoyalty(loyalty)
    return loyalty
  }
  existing.userName = userName || existing.userName
  setLocalLoyalty(existing)
  return existing
}

export function getUserLoyalty(userId) {
  const loyalty = migrateLegacy(getLocalLoyalty())
  if (loyalty && loyalty.userId === userId) {
    return loyalty
  }
  return null
}

/** Merge remote Supabase row into local store for this user */
export async function hydrateLoyaltyFromSupabase(userId, userName, email) {
  const remote = await fetchRemoteLoyalty(userId)
  let local = migrateLegacy(getLocalLoyalty())
  if (!local || local.userId !== userId) {
    local = initUserLoyalty(userId, userName)
  }
  if (remote) {
    const rTime = new Date(remote.updated_at || 0).getTime()
    const lTime = new Date(local.updatedAtSync || 0).getTime()
    if (rTime >= lTime) {
      local.tierPoints = remote.tier_points ?? local.tierPoints
      local.balancePoints = remote.balance_points ?? local.balancePoints
      local.tier = remote.tier || calculateTier(local.tierPoints)
      local.updatedAtSync = remote.updated_at
    }
    setLocalLoyalty(local)
  }
  const demo = email ? applyDemoLoyaltyIfEligible(userId, email, userName) : null
  return demo || migrateLegacy(getLocalLoyalty())
}

function applyEarn(loyalty, pointsEarned, type, itemName, amount) {
  loyalty.tierPoints += pointsEarned
  loyalty.balancePoints += pointsEarned
  loyalty.tier = calculateTier(loyalty.tierPoints)
  const transaction = {
    id: 'tx-' + Date.now(),
    type,
    itemName,
    amountSpent: amount,
    pointsEarned,
    pointsChange: pointsEarned,
    createdAt: new Date().toISOString(),
  }
  loyalty.transactions.unshift(transaction)
  loyalty.transactions = loyalty.transactions.slice(0, 50)
  loyalty.updatedAtSync = new Date().toISOString()
  setLocalLoyalty(loyalty)
  window.dispatchEvent(new Event('loyalty-updated'))
  return { ...loyalty, pointsEarned, newTier: loyalty.tier }
}

/**
 * Earn points from purchases or bookings — increases both tier (lifetime) and redeemable balance.
 */
export async function addLoyaltyPoints(userId, type, itemName, amount) {
  let loyalty = migrateLegacy(getLocalLoyalty())
  if (!loyalty || loyalty.userId !== userId) {
    console.warn('Loyalty not initialized for user')
    return null
  }
  const pointsEarned = calculatePoints(type, amount)
  if (pointsEarned <= 0) {
    return { ...loyalty, pointsEarned: 0 }
  }
  const result = applyEarn(loyalty, pointsEarned, type, itemName, amount)

  await persistRemote(userId, result)
  await insertRemoteTransaction(userId, type, itemName, amount, pointsEarned)

  return result
}

/**
 * Redeem balance points for a catalog reward — tier points unchanged.
 */
export async function redeemLoyaltyPoints(userId, rewardId, itemName, pointsCost) {
  const loyalty = migrateLegacy(getLocalLoyalty())
  if (!loyalty || loyalty.userId !== userId) return { ok: false, error: 'not_found' }
  if (loyalty.balancePoints < pointsCost) {
    return { ok: false, error: 'insufficient', balancePoints: loyalty.balancePoints }
  }
  loyalty.balancePoints -= pointsCost
  loyalty.tier = calculateTier(loyalty.tierPoints)
  const transaction = {
    id: 'tx-' + Date.now(),
    type: 'redemption',
    itemName: itemName || rewardId,
    amountSpent: null,
    pointsEarned: -pointsCost,
    pointsChange: -pointsCost,
    rewardId,
    createdAt: new Date().toISOString(),
  }
  loyalty.transactions.unshift(transaction)
  loyalty.transactions = loyalty.transactions.slice(0, 50)
  loyalty.updatedAtSync = new Date().toISOString()
  setLocalLoyalty(loyalty)
  window.dispatchEvent(new Event('loyalty-updated'))

  await persistRemote(userId, loyalty)
  await insertRemoteTransaction(userId, 'redemption', itemName || rewardId, null, -pointsCost)

  return { ok: true, loyalty: { ...loyalty } }
}

/** Called after a confirmed booking (logged-in guests only). */
export async function earnLoyaltyForBooking(userId, userName, roomName, totalAmount) {
  if (!userId) return null
  let loyalty = getUserLoyalty(userId)
  if (!loyalty) {
    loyalty = initUserLoyalty(userId, userName || 'Guest')
  }
  return addLoyaltyPoints(userId, 'booking', roomName || 'Hotel stay', Number(totalAmount) || 0)
}

export function getTierPerks(tier) {
  const allPerks = []
  const tiers = ['bronze', 'silver', 'gold', 'platinum']
  const tierIdx = tiers.indexOf(tier)

  for (let i = 0; i <= tierIdx; i++) {
    const perks = POINTS_CONFIG.perks[tiers[i]]
    if (perks) {
      allPerks.push(...perks.map((p) => ({ ...p, unlocked: true, tier: tiers[i] })))
    }
  }
  for (let i = tierIdx + 1; i < tiers.length; i++) {
    const perks = POINTS_CONFIG.perks[tiers[i]]
    if (perks) {
      allPerks.push(...perks.map((p) => ({ ...p, unlocked: false, tier: tiers[i] })))
    }
  }
  return allPerks
}

export {
  POINTS_CONFIG,
  calculateTier,
  calculateDiscount,
  calculatePoints,
  getNextTier,
  getPointsToNextTier,
}
