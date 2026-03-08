import { useState } from 'react'

const CATEGORY_COLORS = {
  Electronics: '#00E5FF',
  Computers: '#7B8CFF',
  Gaming: '#B57BFF',
  Sports: '#00FFA3',
  Outdoors: '#57FF8C',
  Kitchen: '#FFB347',
  Home: '#FF8C7B',
  'Smart Home': '#7BFFEE',
  Clothing: '#FF7BE5',
  Fashion: '#FF7BE5',
  Travel: '#FFE57B',
  Photography: '#FF9F7B',
  'Books & Reading': '#C8FF7B',
  'Food & Health': '#7BF5FF',
  'Health & Wellness': '#7BFF9F',
  Toys: '#FFB3E6',
  Beauty: '#FF7BE5',
  Watches: '#FFE57B',
}

function RelevanceBar({ score, animated }) {
  const color = score >= 80 ? '#00FFA3' : score >= 60 ? '#00E5FF' : '#FFB347'
  return (
    <div className="flex items-center gap-2">
      <div
        className="flex-1 rounded-full overflow-hidden"
        style={{ height: '3px', background: 'var(--border)' }}
      >
        <div
          className="h-full rounded-full relevance-bar"
          style={{
            width: animated ? `${score}%` : '0%',
            background: `linear-gradient(90deg, ${color}88, ${color})`,
            boxShadow: `0 0 8px ${color}66`,
          }}
        />
      </div>
      <span
        className="font-mono-custom text-xs font-bold"
        style={{ color, minWidth: '42px', textAlign: 'right' }}
      >
        {score}%
      </span>
    </div>
  )
}

export default function AdCard({ ad, rank, animationDelay = 0 }) {
  const [imgError, setImgError] = useState(false)
  const [animated, setAnimated] = useState(false)
  const categoryColor = CATEGORY_COLORS[ad.category] || '#7A8FA6'

  setTimeout(() => setAnimated(true), animationDelay + 100)

  const truncateDesc = (text, maxLen = 100) => {
    if (text.length <= maxLen) return text
    return text.slice(0, maxLen).trim() + '...'
  }

  return (
    <div
      className="ad-card rounded-xl overflow-hidden flex flex-col"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        animation: `fadeInUp 0.4s ${animationDelay}ms ease both`,
      }}
    >
      {/* Image */}
      <div className="relative overflow-hidden" style={{ height: '160px' }}>
        {!imgError ? (
          <img
            src={ad.image}
            alt={ad.title}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
            style={{ filter: 'brightness(0.85)' }}
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center text-4xl"
            style={{ background: 'var(--bg-elevated)' }}
          >
            {ad.category === 'Electronics' ? '🎧' :
             ad.category === 'Sports' ? '🏃' :
             ad.category === 'Kitchen' ? '🍳' :
             ad.category === 'Travel' ? '✈️' :
             ad.category === 'Gaming' ? '🎮' :
             ad.category === 'Outdoors' ? '🏔️' :
             ad.category === 'Clothing' ? '👕' :
             ad.category === 'Beauty' ? '💄' :
             ad.category === 'Watches' ? '⌚' :
             ad.category === 'Toys' ? '🧸' : '📦'}
          </div>
        )}

        {/* Rank badge */}
        <div
          className="absolute top-2 left-2 font-mono-custom text-xs font-bold px-2 py-1 rounded"
          style={{
            background: rank === 1 ? 'var(--accent)' : 'rgba(8,11,20,0.85)',
            color: rank === 1 ? '#080B14' : 'var(--text-secondary)',
            border: rank === 1 ? 'none' : '1px solid var(--border)',
            backdropFilter: 'blur(8px)',
          }}
        >
          #{rank}
        </div>

        {/* Sponsored badge */}
        <div
          className="absolute top-2 right-2 text-xs px-2 py-1 rounded"
          style={{
            background: 'rgba(8,11,20,0.85)',
            color: 'var(--text-muted)',
            border: '1px solid var(--border)',
            backdropFilter: 'blur(8px)',
            fontSize: '10px',
            letterSpacing: '0.05em',
          }}
        >
          SPONSORED
        </div>

        {/* Category pill */}
        <div
          className="absolute bottom-2 left-2 text-xs px-2 py-1 rounded font-medium"
          style={{
            background: `${categoryColor}20`,
            color: categoryColor,
            border: `1px solid ${categoryColor}40`,
            backdropFilter: 'blur(8px)',
            fontSize: '10px',
          }}
        >
          {ad.category}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        {/* Brand + rating */}
        <div className="flex justify-between items-center">
          <span
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--text-muted)' }}
          >
            {ad.brand}
          </span>
          <div className="flex items-center gap-1">
            <span style={{ color: '#FFB347', fontSize: '11px' }}>★</span>
            <span className="font-mono-custom text-xs" style={{ color: 'var(--text-secondary)' }}>
              {ad.rating}
            </span>
          </div>
        </div>

        {/* Title */}
        <h3
          className="text-sm font-bold leading-snug"
          style={{ color: 'var(--text-primary)', lineHeight: '1.3' }}
        >
          {ad.title}
        </h3>

        {/* Description */}
        <p
          className="text-xs leading-relaxed flex-1"
          style={{ color: 'var(--text-secondary)' }}
        >
          {truncateDesc(ad.description, 110)}
        </p>

        {/* Matched keywords */}
        {ad.matched_keywords.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {ad.matched_keywords.slice(0, 4).map((kw) => (
              <span
                key={kw}
                className="text-xs px-2 py-0.5 rounded-full"
                style={{
                  background: 'var(--accent-dim)',
                  color: 'var(--accent)',
                  border: '1px solid rgba(0,229,255,0.2)',
                  fontSize: '10px',
                }}
              >
                {kw}
              </span>
            ))}
          </div>
        )}

        {/* Relevance bar */}
        <RelevanceBar score={ad.relevance_score} animated={animated} />

        {/* Price + CTA */}
        <div className="flex justify-between items-center pt-1">
          <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
            ₹{ad.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <button
            className="text-xs font-bold px-3 py-2 rounded-lg transition-all duration-200"
            style={{
              background: 'var(--accent-dim)',
              color: 'var(--accent)',
              border: '1px solid rgba(0,229,255,0.3)',
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'var(--accent)'
              e.target.style.color = '#080B14'
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'var(--accent-dim)'
              e.target.style.color = 'var(--accent)'
            }}
          >
            {ad.cta}
          </button>
        </div>
      </div>
    </div>
  )
}