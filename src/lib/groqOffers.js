/**
 * Personalized offers via Groq (shared client in groqClient.js).
 * Analyzes user booking history to generate 3 personalized offers with images.
 */

import { callGroq } from './groqClient'
import { isGroqConfigured } from './groqConfig'

const OFFER_IMAGES = {
  room: [
    'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=600&q=80',
    'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=600&q=80',
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&q=80',
  ],
  spa: [
    'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&q=80',
    'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=600&q=80',
    'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&q=80',
  ],
  dining: [
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80',
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80',
    'https://images.unsplash.com/photo-1555244162-803834f70033?w=600&q=80',
  ],
  activity: [
    'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=600&q=80',
    'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=600&q=80',
    'https://images.unsplash.com/photo-1500463959177-e0869687df26?w=600&q=80',
  ],
}

function getOfferImage(category, index = 0) {
  const images = OFFER_IMAGES[category] || OFFER_IMAGES.room
  return images[index % images.length]
}

function safeParseOffers(text) {
  if (!text || typeof text !== 'string') return []
  const trimmed = text.trim()
  const start = trimmed.indexOf('[')
  const end = trimmed.lastIndexOf(']')
  if (start === -1 || end <= start) return []
  try {
    const parsed = JSON.parse(trimmed.slice(start, end + 1))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function analyzeBookingHistory(bookings) {
  if (!bookings || bookings.length === 0) {
    return { roomTypes: [], occasions: [], totalSpent: 0, avgStay: 0, guestCounts: [] }
  }

  const roomTypes = [...new Set(bookings.map(b => b.roomName || b.room).filter(Boolean))]
  const occasions = [...new Set(bookings.map(b => b.occasion).filter(Boolean))]
  const totalSpent = bookings.reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0)
  const guestCounts = bookings.map(b => b.guests).filter(Boolean)
  
  const stays = bookings.map(b => {
    const checkIn = new Date(b.checkIn)
    const checkOut = new Date(b.checkOut)
    return Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))
  }).filter(s => s > 0)
  const avgStay = stays.length > 0 ? stays.reduce((a, b) => a + b, 0) / stays.length : 0

  return { roomTypes, occasions, totalSpent, avgStay, guestCounts }
}

/**
 * @param {{
 *   displayName: string,
 *   tier: string,
 *   tierPoints: number,
 *   balancePoints: number,
 *   transactions: Array<{ type: string, itemName: string, amountSpent?: number }>,
 *   bookings?: Array<{ roomName?: string, room?: string, checkIn: string, checkOut: string, totalAmount?: number, guests?: number, occasion?: string }>
 * }} ctx
 * @returns {Promise<Array<{ title: string, desc: string, discount: number, expires: string, reason: string, image: string, category: string }>>}
 */
export async function fetchGroqPersonalizedOffers(ctx) {
  if (!isGroqConfigured()) return null

  const txSummary = (ctx.transactions || [])
    .slice(0, 15)
    .map((t) => `${t.type}: ${t.itemName}${t.amountSpent != null ? ` (ETB ${t.amountSpent})` : ''}`)
    .join('\n')

  const bookingAnalysis = analyzeBookingHistory(ctx.bookings)

  const userPrompt = `Guest profile:
Name: ${ctx.displayName}
Loyalty tier: ${ctx.tier}
Lifetime tier points (never spent): ${ctx.tierPoints}
Redeemable balance points: ${ctx.balancePoints}

Past booking history:
- Room types stayed: ${bookingAnalysis.roomTypes.join(', ') || 'None'}
- Occasions: ${bookingAnalysis.occasions.join(', ') || 'None'}
- Total spent at resort: ETB ${bookingAnalysis.totalSpent.toLocaleString()}
- Average stay length: ${bookingAnalysis.avgStay.toFixed(1)} nights
- Typical party size: ${bookingAnalysis.guestCounts[0] || 2} guests

Recent activity (newest first):
${txSummary || 'No recorded purchases yet.'}

Return a JSON array ONLY (no markdown), exactly 3 objects with keys:
- title (string): catchy offer title
- desc (string): compelling description (max 200 chars)
- discount (number): 5-35% discount
- expires (string): YYYY-MM-DD within next 60 days
- reason (string): short reason why this offer suits them
- category (string): one of "room", "spa", "dining", or "activity"

Each offer must be specific to Kuriftu Resort & Spa (Ethiopia) and tied to their booking history when possible. Consider:
- If they booked family rooms, offer family-friendly deals
- If they booked spa, offer spa packages
- If they celebrated occasions (honeymoon, anniversary), offer romantic packages
- Higher tier guests get better discounts
- Past spending indicates affordability - offer upgrades`

  let content
  try {
    content = await callGroq(
      [
        {
          role: 'system',
          content:
            'You are a hospitality revenue manager for Kuriftu Resort & Spa. Output only a valid JSON array of exactly 3 offer objects (keys: title, desc, discount, expires, reason, category). Titles and descriptions must read like real guest-facing promotions. No markdown fences, no prose outside JSON.',
        },
        { role: 'user', content: userPrompt },
      ],
      1024,
    )
  } catch (e) {
    console.warn('[Groq offers]', e.message)
    return null
  }

  const raw = safeParseOffers(content)
  const normalized = raw
    .map((o, index) => {
      const category = String(o.category || 'room').toLowerCase()
      return {
        title: String(o.title || 'Special offer').slice(0, 80),
        desc: String(o.desc || '').slice(0, 220),
        discount: Math.min(50, Math.max(5, Number(o.discount) || 10)),
        expires: String(o.expires || '').slice(0, 10),
        reason: o.reason ? String(o.reason).slice(0, 120) : 'Special offer just for you',
        image: getOfferImage(category, index),
        category,
      }
    })
    .filter((o) => o.title)

  return normalized.length ? normalized : null
}

export { OFFER_IMAGES, getOfferImage }
