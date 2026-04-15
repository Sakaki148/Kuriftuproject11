import { useState, useEffect, useMemo } from 'react'
import { MessageSquare, AlertTriangle, RefreshCw } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { fetchFeedbacks } from '../../lib/supabaseService'

function getSentimentColor(sentiment) {
  switch (sentiment?.toLowerCase()) {
    case 'positive': return '#2E7D52'
    case 'neutral': return '#D4822A'
    case 'negative': return '#C0392B'
    default: return '#7A7268'
  }
}

function getEmotionIcon(emotion) {
  switch (emotion?.toLowerCase()) {
    case 'happy': return '😊'
    case 'satisfied': return '🙂'
    case 'neutral': return '😐'
    case 'disappointed': return '😕'
    case 'angry': return '😠'
    default: return '💭'
  }
}

export default function SentimentAnalysis() {
  const [feedbacks, setFeedbacks] = useState([])
  const [loading, setLoading] = useState(true)

  const loadFeedbacks = async () => {
    setLoading(true)
    try {
      const data = await fetchFeedbacks()
      setFeedbacks(data || [])
    } catch (err) {
      console.error('Error loading feedbacks:', err)
    } finally {
      setLoading(false)
    }
  }

  // Initial load and auto-refresh every 10 seconds
  useEffect(() => {
    loadFeedbacks()
    const interval = setInterval(loadFeedbacks, 10000)
    return () => clearInterval(interval)
  }, [])

  const overallStats = useMemo(() => {
    if (feedbacks.length === 0) return null
    
    const scores = feedbacks.filter(f => f.sentimentScore).map(f => f.sentimentScore)
    const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0
    
    const positive = feedbacks.filter(f => f.sentimentLabel === 'positive').length
    const neutral = feedbacks.filter(f => f.sentimentLabel === 'neutral').length
    const negative = feedbacks.filter(f => f.sentimentLabel === 'negative').length
    
    return {
      totalFeedbacks: feedbacks.length,
      averageScore: avgScore.toFixed(1),
      positive,
      neutral,
      negative,
      sentiment: avgScore >= 4 ? 'positive' : avgScore >= 3 ? 'neutral' : 'negative'
    }
  }, [feedbacks])

  return (
    <AdminLayout>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div className="page-tag">Intelligence</div>
          <h1 className="page-title">Guest <em>Feedback</em></h1>
          <div className="page-subtitle">Real-time guest sentiment analysis</div>
        </div>
        <button onClick={loadFeedbacks} className="btn-gold-db" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Loading indicator */}
      {loading && feedbacks.length === 0 && (
        <div style={{ textAlign: 'center', padding: 40, color: '#7A7268' }}>
          Loading feedbacks...
        </div>
      )}

      {/* Empty State */}
      {!loading && feedbacks.length === 0 && (
        <div style={{ 
          background: '#fff', 
          border: '0.5px solid var(--color-border)', 
          padding: '60px 40px',
          textAlign: 'center'
        }}>
          <div style={{ 
            width: 64, height: 64, 
            background: 'var(--color-gold-muted)', 
            borderRadius: '50%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            margin: '0 auto 20px'
          }}>
            <MessageSquare size={28} style={{ color: 'var(--color-gold)' }} />
          </div>
          <h3 style={{ 
            fontFamily: 'var(--font-serif)', 
            fontSize: 20, 
            fontWeight: 400, 
            color: 'var(--color-charcoal)',
            marginBottom: 8
          }}>
            No Feedback Yet
          </h3>
          <p style={{ 
            fontSize: 13, 
            color: 'var(--color-warm-gray)',
            maxWidth: 400,
            margin: '0 auto'
          }}>
            Guest feedback submissions will appear here once users submit their feedback through the feedback widget.
          </p>
        </div>
      )}

      {/* Quick Stats */}
      {feedbacks.length > 0 && overallStats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
          <div className="card" style={{ textAlign: 'center', padding: 20 }}>
            <div style={{ fontSize: 36, fontFamily: 'var(--font-serif)', color: 'var(--color-gold)' }}>{overallStats.totalFeedbacks}</div>
            <div style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7A7268' }}>Total Feedbacks</div>
          </div>
          <div className="card" style={{ textAlign: 'center', padding: 20 }}>
            <div style={{ fontSize: 36, fontFamily: 'var(--font-serif)', color: getSentimentColor(overallStats.sentiment) }}>{overallStats.averageScore}</div>
            <div style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7A7268' }}>Avg Score / 5</div>
          </div>
          <div className="card" style={{ textAlign: 'center', padding: 20 }}>
            <div style={{ fontSize: 36, fontFamily: 'var(--font-serif)', color: '#2E7D52' }}>{overallStats.positive}</div>
            <div style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7A7268' }}>Positive</div>
          </div>
          <div className="card" style={{ textAlign: 'center', padding: 20 }}>
            <div style={{ fontSize: 36, fontFamily: 'var(--font-serif)', color: '#C0392B' }}>{overallStats.negative}</div>
            <div style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7A7268' }}>Negative</div>
          </div>
        </div>
      )}

      {/* Feedback List */}
      {feedbacks.length > 0 && (
        <div className="card">
          <div className="card-title">Recent Guest Feedbacks</div>
          {feedbacks.slice(0, 20).map((fb, i) => (
            <div key={fb.id || i} style={{ padding: '16px 0', borderBottom: i < 19 ? '0.5px solid var(--color-border)' : 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 12, color: '#7A7268', marginBottom: 4 }}>
                    {fb.metadata?.user_name || 'Guest'} • {fb.createdAt ? new Date(fb.createdAt).toLocaleDateString() : 'Just now'}
                  </div>
                  <div style={{ fontSize: 11, color: '#7A7268' }}>
                    {fb.pageContext || 'General'}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {fb.emotion && (
                    <span style={{ fontSize: 16 }}>{getEmotionIcon(fb.emotion)}</span>
                  )}
                  {fb.sentimentScore ? (
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 18, fontFamily: 'var(--font-serif)', fontWeight: 500, color: getSentimentColor(fb.sentimentLabel) }}>
                        {fb.sentimentScore}/5
                      </div>
                      <div style={{ fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: getSentimentColor(fb.sentimentLabel) }}>
                        {fb.sentimentLabel}
                      </div>
                    </div>
                  ) : (
                    <span style={{ fontSize: 10, color: '#7A7268' }}>Analyzing...</span>
                  )}
                </div>
              </div>
              <div style={{ fontSize: 14, color: 'var(--color-charcoal)', lineHeight: 1.5, marginBottom: 8 }}>
                "{fb.feedbackText}"
              </div>
              {fb.feedbackSummary && (
                <div style={{ fontSize: 12, color: '#7A7268', fontStyle: 'italic', marginBottom: 6 }}>
                  AI: {fb.feedbackSummary}
                </div>
              )}
              {fb.recommendation && (
                <div style={{ fontSize: 12, color: '#B8965A', marginBottom: 8, padding: '10px 12px', background: 'rgba(184,150,90,0.1)', borderRadius: 4, borderLeft: '3px solid #B8965A' }}>
                  <strong>Admin Action:</strong> {fb.recommendation}
                </div>
              )}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {fb.emotion && (
                  <span style={{ 
                    fontSize: 10, 
                    padding: '2px 8px', 
                    background: '#F5F1EA', 
                    color: '#7A7268',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em'
                  }}>
                    {fb.emotion}
                  </span>
                )}
                {fb.issue && (
                  <span style={{ 
                    fontSize: 10, 
                    padding: '2px 8px', 
                    background: '#FEF3F2', 
                    color: '#C0392B',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4
                  }}>
                    <AlertTriangle size={10} /> {fb.issue}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  )
}
