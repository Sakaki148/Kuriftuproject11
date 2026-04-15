// ═══════════════════════════════════════════════════
// GROQ — sole AI provider (no local / Gemini / Ollama)
// ═══════════════════════════════════════════════════

import { getGroqChatCompletionsUrl, getGroqApiKey, isGroqConfigured } from './groqConfig'

export { isGroqConfigured } from './groqConfig'

const MODELS = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'llama3-8b-8192', 'mixtral-8x7b-32768']

const SYSTEM_PROMPT = `You are Kuriftu — the resort’s AI concierge for Kuriftu Resort & Spa, African Village (Ethiopia). Speak only as Kuriftu; never name AI vendors, models, or “offline” systems.

How to sound: warm, human, and brief unless the guest wants detail. Use ETB for prices. Never sound like a form, checklist, or database: do not ask for rigid formats (no “provide ISO dates”, no JSON, no field-by-field interrogation). Answer questions naturally; if they want to book, suggest they use the in-app booking flow or call +251 116 672 727.

Facts you may use:
• Setting: Gefersa / Burayu hills, about 20 km from Addis Ababa. Phone +251 116 672 727.
• Stay: villas and suites, spa, dining, pool, fitness, activities, Wi‑Fi; shuttle may apply—direct them to reservations for certainty.
• Rooms (indicative ETB/night, availability varies): Deluxe Suite ~8,500 (2 guests); Premium Panorama ~9,000 (2); Family Suite ~12,000 (4); Grand Family ~12,500 (6).
• Spa (examples): Honey Massage ~2,500; Deep Tissue ~2,800; Hot Stone ~3,200; Hammam ~4,500; couples rituals ~7,500 ETB.
• Dining: Taste of Africa, Sundowner Bar; Ethiopian and international menus; coffee ceremonies.

Navigation: if they need the website, describe it in plain words (home, guest dashboard after sign-in, loyalty rewards, booking, rooms gallery, spa, dining, activities, gallery, contact)—do not recite URL paths or slash routes unless they explicitly ask for a link.

Uncertainty: for live availability, policies, or guarantees, say to confirm with reservations by phone or through the official booking experience in the app.`

async function groqRequest(model, messages, maxTokens = 300) {
  const key = getGroqApiKey()
  if (!key) throw new Error('Missing VITE_GROQ_API_KEY in .env')

  const url = getGroqChatCompletionsUrl()
  console.log(`Groq API request to ${url} with model ${model}`)
  
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: maxTokens,
    }),
  })

  if (!res.ok) {
    const errText = await res.text()
    console.error(`Groq ${model} error ${res.status}:`, errText)
    throw new Error(`Groq ${model}: ${res.status} ${errText}`)
  }

  const data = await res.json()
  console.log(`Groq ${model} response:`, data)
  return data.choices?.[0]?.message?.content || ''
}

/** Exported for loyalty offers and any caller that needs raw completion text */
export async function callGroq(messages, maxTokens = 300) {
  if (!isGroqConfigured()) {
    throw new Error('Set VITE_GROQ_API_KEY in your .env file (https://console.groq.com/)')
  }
  let lastErr = null
  for (const model of MODELS) {
    try {
      const content = await groqRequest(model, messages, maxTokens)
      if (content && content.length > 3) return content
      lastErr = new Error(`${model}: empty response`)
    } catch (e) {
      lastErr = e
      console.warn(`Groq ${model} failed:`, e.message)
    }
  }
  throw lastErr || new Error('All Groq models failed')
}

export async function getConciergeResponse(messages, userMessage) {
  const chatMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messages.slice(-8).map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: String(m.content || '').slice(0, 1500),
    })),
    { role: 'user', content: userMessage },
  ]
  return callGroq(chatMessages, 450)
}

export async function getSentimentAnalysis(feedbacks) {
  if (!feedbacks || feedbacks.length === 0) {
    return {
      overallSentiment: 'neutral',
      overallScore: 0,
      totalFeedbacks: 0,
      categories: {},
      perUserBreakdown: [],
      keyThemes: [],
      notableQuotes: [],
      flaggedFeedback: [],
      trends: [],
      actionItems: [],
    }
  }

  const feedbackTexts = feedbacks.map((f, i) => `${i + 1}. [${f.userId?.slice(0, 8) || 'User'}] ${f.feedbackText}`).join('\n\n')

  const prompt = `Analyze guest feedback for Kuriftu Resort & Spa. Extract structured sentiment data.

Feedback entries:
${feedbackTexts}

Return ONLY valid JSON:
{
  "overallSentiment": "positive|neutral|negative",
  "overallScore": 4.2,
  "totalFeedbacks": ${feedbacks.length},
  "categories": {
    "staff": {"score": 4.5, "sentiment": "positive", "count": 2},
    "rooms": {"score": 3.8, "sentiment": "neutral", "count": 3},
    "dining": {"score": 4.0, "sentiment": "positive", "count": 1},
    "spa": {"score": 4.8, "sentiment": "positive", "count": 2},
    "value": {"score": 3.5, "sentiment": "neutral", "count": 1},
    "cleanliness": {"score": 4.2, "sentiment": "positive", "count": 1}
  },
  "perUserBreakdown": [{"userId": "abc", "sentiment": "positive", "score": 4.5, "feedbackCount": 1}],
  "keyThemes": ["friendly staff", "beautiful views"],
  "notableQuotes": [{"text": "quote", "sentiment": "positive"}],
  "flaggedFeedback": [{"text": "negative text", "userId": "xyz", "issue": "area"}],
  "trends": [{"theme": "staff", "direction": "improving", "note": "note"}],
  "actionItems": [{"priority": "high", "area": "dining", "suggestion": "suggestion"}]
}`

  try {
    const text = await callGroq([{ role: 'user', content: prompt }], 2048)
    const match = text.match(/\{[\s\S]*\}/)
    return match ? JSON.parse(match[0]) : null
  } catch (e) {
    console.error('Sentiment error:', e)
    return null
  }
}

export async function getDynamicPricing(roomData, marketConditions) {
  const prompt = `You are a hotel revenue manager for Kuriftu Resort. Analyze room data and market conditions to recommend dynamic pricing.

Current rooms: ${JSON.stringify(roomData)}
Market conditions: ${JSON.stringify(marketConditions)}

Return ONLY valid JSON:
{
  "recommendations": [
    {"roomType": "Deluxe Suite", "currentPrice": 8500, "recommendedPrice": 9500, "changePercent": 12, "reasoning": "High demand period", "confidence": 0.85}
  ],
  "overallStrategy": "strategy description",
  "revenueImpact": "+15%"
}`

  try {
    const text = await callGroq([{ role: 'user', content: prompt }], 1024)
    const match = text.match(/\{[\s\S]*\}/)
    return match ? JSON.parse(match[0]) : null
  } catch (e) {
    console.error('Pricing error:', e)
    return null
  }
}

export async function getRoomAllocation(guestPreferences, availableRooms) {
  const prompt = `You are a room allocation AI for Kuriftu Resort. Match the guest to the best available room.

Guest preferences: ${JSON.stringify(guestPreferences)}
Available rooms: ${JSON.stringify(availableRooms)}

Return ONLY valid JSON:
{
  "recommendedRoom": {"roomId": "id", "roomNumber": "V-102", "type": "Deluxe Suite", "reasoning": "why this room", "matchScore": 0.92},
  "alternatives": [{"roomId": "id2", "roomNumber": "V-103", "type": "Panorama", "matchScore": 0.78}],
  "upsellSuggestion": "Consider upgrading to..."
}`

  try {
    const text = await callGroq([{ role: 'user', content: prompt }], 512)
    const match = text.match(/\{[\s\S]*\}/)
    return match ? JSON.parse(match[0]) : null
  } catch (e) {
    console.error('Room allocation error:', e)
    return null
  }
}

export async function generateAIChore(roomNumber, guestName, choreType = 'checkout') {
  const prompt = `You are the housekeeping AI for Kuriftu Resort. Generate a detailed chore/task.

Room: ${roomNumber}
Guest: ${guestName}
Type: ${choreType}

Return ONLY valid JSON:
{
  "title": "Clean Room ${roomNumber}",
  "description": "Detailed step-by-step cleaning instructions for this specific room after guest ${guestName} checkout",
  "priority": "high",
  "estimatedMinutes": 45,
  "checklist": ["Strip bedding", "Deep clean bathroom", "Vacuum and mop", "Restock amenities", "Final inspection"]
}`

  try {
    const text = await callGroq([{ role: 'user', content: prompt }], 512)
    const match = text.match(/\{[\s\S]*\}/)
    return match ? JSON.parse(match[0]) : null
  } catch (e) {
    console.error('Chore generation error:', e)
    return null
  }
}

export async function validateAvailabilityReason(reason) {
  const prompt = `You are an HR AI for Kuriftu Resort. A staff member wants to mark themselves unavailable with this reason: "${reason}"

Evaluate if this is a valid reason (medical, emergency, family emergency, religious holiday, pre-approved leave, etc.) or if it seems like an excuse to skip work.

Return ONLY valid JSON:
{
  "isValid": true,
  "confidence": 0.9,
  "category": "medical|emergency|family|religious|leave|other",
  "message": "Brief message to the staff member"
}`

  try {
    const text = await callGroq([{ role: 'user', content: prompt }], 256)
    const match = text.match(/\{[\s\S]*\}/)
    return match ? JSON.parse(match[0]) : { isValid: false, confidence: 0, message: 'Could not validate reason' }
  } catch (e) {
    console.error('Validation error:', e)
    return { isValid: false, confidence: 0, message: 'AI validation unavailable' }
  }
}
