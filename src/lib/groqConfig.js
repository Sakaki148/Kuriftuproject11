/**
 * Groq OpenAI-compatible API — single AI backend for the app.
 * Set VITE_GROQ_API_KEY in .env (see https://console.groq.com/)
 */

const KEY = import.meta.env.VITE_GROQ_API_KEY || ''

export function isGroqConfigured() {
  return typeof KEY === 'string' && KEY.trim().length > 0
}

export function getGroqApiKey() {
  return KEY.trim()
}

/** POST /chat/completions — always call Groq directly to avoid proxy issues */
export function getGroqChatCompletionsUrl() {
  return 'https://api.groq.com/openai/v1/chat/completions'
}
