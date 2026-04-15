import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, X, Send, Star, Loader2 } from 'lucide-react'
import useStore from '../store/useStore'
import { supabase } from '../lib/supabase'
import { callGroq, isGroqConfigured } from '../lib/groqClient'

async function analyzeFeedback(text, rating) {
  const sentiment = rating >= 4 ? 'positive' : rating === 3 ? 'neutral' : 'negative'
  const emotion = rating === 5 ? 'happy' : rating >= 4 ? 'satisfied' : rating === 3 ? 'neutral' : rating === 2 ? 'disappointed' : 'angry'
  
  // If Groq is not configured, return basic analysis
  if (!isGroqConfigured()) {
    return {
      sentiment,
      score: rating,
      emotion,
      summary: rating >= 4 ? 'Positive feedback received' : 'Feedback received - review needed',
      issue: null,
      recommendation: rating < 4 ? 'Review feedback and improve service' : null
    }
  }

  const prompt = `You are a hotel manager AI analyzing guest feedback for Kuriftu Resort & Spa.

Guest Feedback: "${text}"
Rating: ${rating}/5 stars

Analyze this feedback and respond ONLY with valid JSON:
{
  "sentiment": "positive|neutral|negative",
  "score": ${rating},
  "emotion": "${emotion}",
  "summary": "2-3 word summary",
  "issue": "specific issue or null",
  "recommendation": "specific action admin should take or null"
}`

  try {
    const result = await callGroq([{ role: 'user', content: prompt }], 512)
    console.log('Groq result:', result)
    
    const match = result.match(/\{[\s\S]*\}/)
    if (match) {
      const parsed = JSON.parse(match[0])
      console.log('Parsed analysis:', parsed)
      return parsed
    }
  } catch (e) {
    console.error('Groq API error:', e.message)
  }
  
  // Fallback if API fails
  return {
    sentiment,
    score: rating,
    emotion,
    summary: rating >= 4 ? 'Positive feedback received' : 'Feedback received - review needed',
    issue: null,
    recommendation: rating < 4 ? 'Review feedback and improve service' : null
  }
}

export default function FeedbackWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [feedbackText, setFeedbackText] = useState('')
  const [rating, setRating] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const storeUser = useStore(s => s.user)
  const [user, setUser] = useState(null)

  // Get user on mount
  useEffect(() => {
    async function getUser() {
      if (storeUser) {
        setUser(storeUser)
      } else if (supabase) {
        const { data: { user } } = await supabase.auth.getUser()
        setUser(user)
      }
    }
    getUser()
  }, [storeUser])

  const pageContext = window.location.pathname

  const handleSubmit = async () => {
    if (!feedbackText.trim() || rating === 0) {
      console.log('Validation failed:', { hasText: !!feedbackText.trim(), rating })
      return
    }

    setSubmitting(true)
    setAnalyzing(true)
    try {
      console.log('Analyzing feedback...')
      // Try Groq analysis but continue even if it fails
      let analysis = null
      try {
        analysis = await analyzeFeedback(feedbackText, rating)
      } catch (e) {
        console.warn('Groq analysis failed, using fallback')
      }
      setAnalyzing(false)

      // Use rating-based fallback
      const sentiment = rating >= 4 ? 'positive' : rating === 3 ? 'neutral' : 'negative'
      const emotion = rating === 5 ? 'happy' : rating >= 4 ? 'satisfied' : rating === 3 ? 'neutral' : rating === 2 ? 'disappointed' : 'angry'
      const recommendation = rating < 4 ? "Review this feedback and take corrective action." : null

      console.log('Saving to Supabase...', { userId: user?.id, analysis })
      
      // Save to Supabase with sentiment data
      const feedbackData = {
        feedback_text: feedbackText,
        page_context: pageContext,
        sentiment_score: analysis?.score || rating,
        sentiment_label: analysis?.sentiment || sentiment,
        emotion: analysis?.emotion || emotion,
        feedback_summary: analysis?.summary || null,
        issue: analysis?.issue || null,
        recommendation: analysis?.recommendation || recommendation,
        metadata: {
          user_email: user?.email || 'anonymous',
          user_name: user?.email?.split('@')[0] || 'Guest',
          original_rating: rating
        }
      }
      
      // Only add user_id if user exists
      if (user?.id) {
        feedbackData.user_id = user.id
      }

      const { data, error } = await supabase.from('feedbacks').insert(feedbackData).select()

      if (error) {
        console.error('Supabase error:', error)
        throw error
      }
      
      console.log('Feedback saved:', data)

      setSubmitted(true)
      setTimeout(() => {
        setIsOpen(false)
        setSubmitted(false)
        setFeedbackText('')
        setRating(0)
      }, 2000)
    } catch (err) {
      console.error('Error submitting feedback:', err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="feedback-widget-container">
        <button
          className="feedback-toggle-btn"
          onClick={() => setIsOpen(true)}
        >
          <MessageSquare size={20} />
          <span>Feedback</span>
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="feedback-panel"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            <div className="feedback-header">
              <h3>Share Your Feedback</h3>
              <button className="feedback-close" onClick={() => setIsOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="feedback-body">
              {!user ? (
                <div className="feedback-login-prompt">
                  <p>Please sign in to submit feedback</p>
                  <a href="/signin" className="btn-signin">Sign In</a>
                </div>
              ) : submitted ? (
                <div className="feedback-success">
                  <div className="success-icon">✓</div>
                  <p>Thank you for your feedback!</p>
                </div>
              ) : (
                <>
                  <div className="feedback-rating">
                    <p>How would you rate your experience?</p>
                    <div className="rating-stars">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          className={`star-btn ${rating >= star ? 'active' : ''}`}
                          onClick={() => setRating(star)}
                        >
                          <Star size={24} fill={rating >= star ? '#B8965A' : 'none'} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="feedback-textarea">
                    <textarea
                      placeholder="Tell us about your experience..."
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      rows={4}
                    />
                  </div>

                  <button
                    className="feedback-submit-btn"
                    onClick={handleSubmit}
                    disabled={submitting || !feedbackText.trim() || rating === 0}
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={16} className="spin" />
                        {analyzing ? 'Analyzing...' : 'Submitting...'}
                      </>
                    ) : (
                      <>
                        <Send size={16} />
                        Submit Feedback
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
