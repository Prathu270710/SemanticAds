import { useState, useEffect, useRef } from 'react'
import { recommendAds, getStats } from './api/recommend'
import { DEMO_PRESETS } from './api/presets'

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const C = {
  bg: '#05070F',
  bgCard: '#0C1020',
  bgElevated: '#111827',
  bgHover: '#162032',
  border: '#1E2D45',
  borderBright: '#2A4060',
  accent: '#3B82F6',
  accentHover: '#2563EB',
  accentGlow: 'rgba(59,130,246,0.15)',
  green: '#10B981',
  amber: '#F59E0B',
  red: '#EF4444',
  purple: '#8B5CF6',
  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#475569',
}

const font = "'DM Sans', 'Segoe UI', system-ui, sans-serif"
const mono = "'JetBrains Mono', 'Fira Code', monospace"

// ─── CATEGORY DATA ────────────────────────────────────────────────────────────
const CATEGORIES = [
  {
    id: 'Electronics', label: 'Electronics', emoji: '⚡',
    color: '#3B82F6', bg: 'rgba(59,130,246,0.1)',
    subs: ['Smartphones', 'Laptops', 'Headphones', 'Tablets', 'Smartwatches', 'Speakers', 'Cameras', 'TVs', 'Gaming Consoles'],
    brands: ['Apple', 'Samsung', 'Sony', 'Bose', 'LG', 'Google', 'OnePlus', 'Boat'],
  },
  {
    id: 'Sports', label: 'Sports & Fitness', emoji: '🏃',
    color: '#10B981', bg: 'rgba(16,185,129,0.1)',
    subs: ['Running Shoes', 'Gym Equipment', 'Yoga & Pilates', 'Cycling', 'Cricket', 'Badminton', 'Football', 'Strength Training'],
    brands: ['Nike', 'Adidas', 'Puma', 'Reebok', 'Yonex', 'Decathlon', 'Vector', 'Cosco'],
  },
  {
    id: 'Kitchen', label: 'Kitchen & Home', emoji: '🍳',
    color: '#F59E0B', bg: 'rgba(245,158,11,0.1)',
    subs: ['Coffee Makers', 'Cookware', 'Kitchen Appliances', 'Storage & Containers', 'Blenders', 'Air Fryers', 'Dinner Sets'],
    brands: ['Prestige', 'Philips', 'Bajaj', 'Bosch', 'Morphy Richards', 'InstantPot', 'Hawkins'],
  },
  {
    id: 'Clothing', label: 'Fashion', emoji: '👕',
    color: '#EC4899', bg: 'rgba(236,72,153,0.1)',
    subs: ["Men's Clothing", "Women's Clothing", 'Shoes', 'Watches', 'Jeans', 'T-Shirts', 'Ethnic Wear', 'Innerwear'],
    brands: ['Levi\'s', 'H&M', 'Zara', 'Peter England', 'Allen Solly', 'Van Heusen', 'Bata'],
  },
  {
    id: 'Toys', label: 'Toys & Games', emoji: '🧸',
    color: '#8B5CF6', bg: 'rgba(139,92,246,0.1)',
    subs: ['Action Figures', 'Board Games', 'STEM Toys', 'Puzzles', 'Remote Control', 'Dolls', 'Outdoor Play'],
    brands: ['Lego', 'Hasbro', 'Mattel', 'Fisher-Price', 'Hot Wheels', 'Funskool'],
  },
  {
    id: 'Books & Reading', label: 'Books', emoji: '📚',
    color: '#06B6D4', bg: 'rgba(6,182,212,0.1)',
    subs: ['Fiction', 'Non-Fiction', 'Self Help', 'Textbooks', "Children's Books", 'Biographies', 'Science & Tech'],
    brands: ['Penguin', 'Harper Collins', 'Oxford', 'Scholastic', 'S. Chand', 'Arihant'],
  },
  {
    id: 'Beauty', label: 'Beauty & Health', emoji: '✨',
    color: '#F472B6', bg: 'rgba(244,114,182,0.1)',
    subs: ['Skincare', 'Makeup', 'Hair Care', 'Fragrances', 'Men\'s Grooming', 'Vitamins & Supplements'],
    brands: ['Lakme', 'Maybelline', 'L\'Oreal', 'Mamaearth', 'WOW', 'Himalaya', 'Biotique'],
  },
  {
    id: 'Outdoors', label: 'Outdoors & Travel', emoji: '🏕️',
    color: '#34D399', bg: 'rgba(52,211,153,0.1)',
    subs: ['Camping & Hiking', 'Backpacks', 'Luggage & Bags', 'Travel Accessories', 'Trekking Gear', 'Cycling'],
    brands: ['Wildcraft', 'Quechua', 'American Tourister', 'Skybags', 'Safari', 'VIP'],
  },
  {
    id: 'Gaming', label: 'Gaming', emoji: '🎮',
    color: '#A78BFA', bg: 'rgba(167,139,250,0.1)',
    subs: ['Gaming Consoles', 'Controllers', 'Gaming Headsets', 'PC Games', 'Gaming Chairs', 'Gaming Mice', 'Keyboards'],
    brands: ['Sony', 'Microsoft', 'Nintendo', 'Razer', 'Corsair', 'SteelSeries', 'Logitech'],
  },
]

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const btn = (color = C.accent, outline = false) => ({
  background: outline ? 'transparent' : color,
  color: outline ? color : '#fff',
  border: `1.5px solid ${color}`,
  borderRadius: '10px',
  padding: '10px 20px',
  fontSize: '14px',
  fontWeight: 600,
  cursor: 'pointer',
  fontFamily: font,
  transition: 'all 0.2s',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
})

const card = (extra = {}) => ({
  background: C.bgCard,
  border: `1px solid ${C.border}`,
  borderRadius: '16px',
  ...extra,
})

// ─── GLOBAL STYLES INJECTION ──────────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Serif+Display&family=JetBrains+Mono:wght@400;600&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${C.bg}; color: ${C.textPrimary}; font-family: ${font}; }
  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: ${C.bg}; }
  ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 4px; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
  @keyframes shimmer { 0% { background-position:-200% center; } 100% { background-position:200% center; } }
  @keyframes float { 0%,100% { transform:translateY(0px); } 50% { transform:translateY(-10px); } }
  @keyframes spin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
  .fade-up { animation: fadeUp 0.5s ease both; }
  .fade-in { animation: fadeIn 0.4s ease both; }
  .shimmer {
    background: linear-gradient(90deg, ${C.bgElevated} 25%, ${C.border} 50%, ${C.bgElevated} 75%);
    background-size: 200% auto;
    animation: shimmer 1.5s linear infinite;
  }
  input[type=range] { -webkit-appearance:none; height:4px; border-radius:4px; background:${C.border}; outline:none; }
  input[type=range]::-webkit-slider-thumb { -webkit-appearance:none; width:16px; height:16px; border-radius:50%; background:${C.accent}; cursor:pointer; }
  select option { background: ${C.bgCard}; color: ${C.textPrimary}; }
`

// ─── PAGE 1: LANDING ──────────────────────────────────────────────────────────
function LandingPage({ onStart, stats }) {
  const steps = [
    { icon: '📄', title: 'Paste or Browse', desc: 'Drop any article text or browse by category to find what you need' },
    { icon: '🧠', title: 'NLP Analysis', desc: 'AI extracts semantic meaning using sentence embeddings and keyword analysis' },
    { icon: '⚡', title: 'Vector Search', desc: 'FAISS searches 8,790+ products in milliseconds using cosine similarity' },
    { icon: '🎯', title: 'Ranked Results', desc: 'Products ranked by relevance score — most relevant first, no tracking' },
  ]

  return (
    <div style={{ minHeight: '100vh', fontFamily: font }}>

      {/* Navbar */}
      <nav style={{ borderBottom: `1px solid ${C.border}`, padding: '0 48px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: C.bgCard, position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: C.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '14px', color: '#fff' }}>S</div>
          <span style={{ fontWeight: 700, fontSize: '16px' }}>SemanticAds</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          {stats && (
            <span style={{ fontSize: '13px', color: C.textMuted }}>
              <span style={{ color: C.accent, fontFamily: mono, fontWeight: 600 }}>{stats.total_ads?.toLocaleString()}</span> products indexed
            </span>
          )}
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: C.green, boxShadow: `0 0 8px ${C.green}` }} />
          <span style={{ fontSize: '13px', color: C.textMuted }}>API Live</span>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '80px 48px 60px', textAlign: 'center' }}>
        <div className="fade-up" style={{ animationDelay: '0ms' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(59,130,246,0.1)', border: `1px solid rgba(59,130,246,0.3)`, borderRadius: '100px', padding: '6px 16px', fontSize: '13px', color: C.accent, marginBottom: '32px' }}>
            🔒 No cookies · No tracking · Pure semantic intelligence
          </div>
        </div>

        <div className="fade-up" style={{ animationDelay: '80ms' }}>
          <h1 style={{ fontSize: 'clamp(40px, 6vw, 72px)', fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.03em', marginBottom: '24px', fontFamily: "'DM Serif Display', serif" }}>
            Ads that understand
            <br />
            <span style={{ color: C.accent }}>what you're reading</span>
          </h1>
        </div>

        <div className="fade-up" style={{ animationDelay: '160ms' }}>
          <p style={{ fontSize: '18px', color: C.textSecondary, maxWidth: '560px', margin: '0 auto 48px', lineHeight: 1.7 }}>
            Paste any article or browse by category. Our NLP engine finds the most relevant products from 8,790+ real Amazon listings — instantly.
          </p>
        </div>

        <div className="fade-up" style={{ animationDelay: '240px', display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={onStart} style={{ ...btn(C.accent), fontSize: '16px', padding: '14px 32px', boxShadow: `0 0 32px rgba(59,130,246,0.3)` }}
            onMouseEnter={e => e.currentTarget.style.background = C.accentHover}
            onMouseLeave={e => e.currentTarget.style.background = C.accent}>
            🚀 Start Exploring
          </button>
          <button onClick={onStart} style={{ ...btn(C.accent, true), fontSize: '16px', padding: '14px 32px' }}
            onMouseEnter={e => { e.currentTarget.style.background = C.accentGlow }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}>
            📄 Paste Article Text
          </button>
        </div>

        {/* Stats row */}
        <div className="fade-up" style={{ animationDelay: '320ms', display: 'flex', gap: '48px', justifyContent: 'center', marginTop: '64px', flexWrap: 'wrap' }}>
          {[
            { value: '8,790+', label: 'Real Products' },
            { value: '384-dim', label: 'Vector Space' },
            { value: '<100ms', label: 'Search Speed' },
            { value: '0', label: 'Cookies Used' },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 800, color: C.textPrimary, fontFamily: mono }}>{s.value}</div>
              <div style={{ fontSize: '13px', color: C.textMuted, marginTop: '4px' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 48px 80px' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h2 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '12px' }}>How it works</h2>
          <p style={{ color: C.textSecondary, fontSize: '16px' }}>Four steps from content to contextual ad in under a second</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
          {steps.map((step, i) => (
            <div key={i} className="fade-up" style={{ ...card({ padding: '28px 24px' }), animationDelay: `${i * 80}ms`, position: 'relative' }}>
              <div style={{ fontSize: '36px', marginBottom: '16px' }}>{step.icon}</div>
              <div style={{ fontSize: '11px', fontFamily: mono, color: C.accent, marginBottom: '8px', letterSpacing: '0.1em' }}>STEP {String(i + 1).padStart(2, '0')}</div>
              <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '10px' }}>{step.title}</div>
              <div style={{ fontSize: '13px', color: C.textSecondary, lineHeight: 1.6 }}>{step.desc}</div>
              <div style={{ position: 'absolute', top: '20px', right: '20px', fontSize: '11px', fontFamily: mono, color: C.textMuted, background: C.bgElevated, padding: '4px 8px', borderRadius: '6px' }}>{i + 1}/4</div>
            </div>
          ))}
        </div>
      </div>

      {/* Demo preview */}
      <div style={{ borderTop: `1px solid ${C.border}`, padding: '80px 48px', background: C.bgCard }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '16px' }}>Try it yourself</h2>
          <p style={{ color: C.textSecondary, marginBottom: '40px', fontSize: '16px' }}>Click any preset article to see real-time contextual matching</p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {DEMO_PRESETS.map((p, i) => (
              <button key={i} onClick={onStart} style={{ ...btn(C.accent, true), padding: '10px 18px', fontSize: '13px' }}
                onMouseEnter={e => { e.currentTarget.style.background = C.accentGlow; e.currentTarget.style.borderColor = C.accent }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── PAGE 2: CATEGORY PICKER ──────────────────────────────────────────────────
function CategoryPage({ onSelect, onTextMode, onBack }) {
  const [hovered, setHovered] = useState(null)

  return (
    <div style={{ minHeight: '100vh', fontFamily: font }}>
      <PageHeader title="What are you looking for?" subtitle="Choose a category to get started" onBack={onBack} />

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '48px' }}>

        {/* Text mode banner */}
        <div style={{ ...card({ padding: '20px 28px', marginBottom: '40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }), border: `1px solid rgba(59,130,246,0.3)`, background: 'rgba(59,130,246,0.05)' }}>
          <div>
            <div style={{ fontWeight: 600, marginBottom: '4px' }}>📄 Have an article? Use Smart Paste</div>
            <div style={{ fontSize: '13px', color: C.textSecondary }}>Paste any webpage text and let AI find the most relevant products automatically</div>
          </div>
          <button onClick={onTextMode} style={{ ...btn(C.accent), whiteSpace: 'nowrap' }}>
            Paste Article →
          </button>
        </div>

        <div style={{ fontSize: '13px', color: C.textMuted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '20px', fontFamily: mono }}>
          Browse by Category
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
          {CATEGORIES.map((cat, i) => (
            <button
              key={cat.id}
              className="fade-up"
              onClick={() => onSelect(cat)}
              onMouseEnter={() => setHovered(cat.id)}
              onMouseLeave={() => setHovered(null)}
              style={{
                ...card({ padding: '28px 24px' }),
                animationDelay: `${i * 40}ms`,
                border: `1px solid ${hovered === cat.id ? cat.color : C.border}`,
                background: hovered === cat.id ? cat.bg : C.bgCard,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.2s',
                transform: hovered === cat.id ? 'translateY(-3px)' : 'none',
                boxShadow: hovered === cat.id ? `0 8px 32px ${cat.color}20` : 'none',
              }}
            >
              <div style={{ fontSize: '36px', marginBottom: '14px' }}>{cat.emoji}</div>
              <div style={{ fontSize: '15px', fontWeight: 700, color: C.textPrimary, marginBottom: '6px' }}>{cat.label}</div>
              <div style={{ fontSize: '12px', color: C.textMuted }}>{cat.subs.length} subcategories</div>
              <div style={{ marginTop: '16px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {cat.subs.slice(0, 2).map(s => (
                  <span key={s} style={{ fontSize: '10px', padding: '3px 8px', borderRadius: '100px', background: `${cat.color}15`, color: cat.color, border: `1px solid ${cat.color}30` }}>{s}</span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── PAGE 3: BROWSE + FILTERS ─────────────────────────────────────────────────
function BrowsePage({ category, onBack, onResults }) {
  const [selectedSub, setSelectedSub] = useState(null)
  const [selectedBrands, setSelectedBrands] = useState([])
  const [priceRange, setPriceRange] = useState([0, 50000])
  const [minRating, setMinRating] = useState(0)
  const [customText, setCustomText] = useState('')
  const [loading, setLoading] = useState(false)

  const buildQuery = () => {
    if (customText.trim().length > 20) return customText
    const parts = []
    if (selectedSub) parts.push(selectedSub)
    else parts.push(category.label)
    if (selectedBrands.length > 0) parts.push(`brands: ${selectedBrands.join(', ')}`)
    parts.push(`price range ${priceRange[0]} to ${priceRange[1]}`)
    if (minRating > 0) parts.push(`rating above ${minRating} stars`)
    return parts.join('. ')
  }

  const handleSearch = async () => {
    const query = buildQuery()
    if (query.length < 5) return
    setLoading(true)
    try {
      const data = await recommendAds({ text: query, topK: 20, categoryFilter: category.id })
      onResults(data, category)
    } catch (e) {
      alert('API error — make sure backend is running')
    } finally {
      setLoading(false)
    }
  }

  const toggleBrand = (b) => setSelectedBrands(prev => prev.includes(b) ? prev.filter(x => x !== b) : [...prev, b])

  return (
    <div style={{ minHeight: '100vh', fontFamily: font }}>
      <PageHeader
        title={`${category.emoji} ${category.label}`}
        subtitle="Filter and search to find exactly what you need"
        onBack={onBack}
        color={category.color}
      />

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 48px', display: 'grid', gridTemplateColumns: '280px 1fr', gap: '32px' }}>

        {/* LEFT: Filters */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Subcategories */}
          <div style={card({ padding: '20px' })}>
            <div style={{ fontSize: '12px', fontFamily: mono, color: C.textMuted, marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Subcategory</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {category.subs.map(sub => (
                <button key={sub} onClick={() => setSelectedSub(selectedSub === sub ? null : sub)}
                  style={{
                    background: selectedSub === sub ? `${category.color}15` : 'transparent',
                    border: `1px solid ${selectedSub === sub ? category.color : 'transparent'}`,
                    color: selectedSub === sub ? category.color : C.textSecondary,
                    borderRadius: '8px', padding: '8px 12px', cursor: 'pointer',
                    fontSize: '13px', fontWeight: selectedSub === sub ? 600 : 400,
                    textAlign: 'left', transition: 'all 0.15s', fontFamily: font,
                  }}
                  onMouseEnter={e => { if (selectedSub !== sub) e.currentTarget.style.background = C.bgHover }}
                  onMouseLeave={e => { if (selectedSub !== sub) e.currentTarget.style.background = 'transparent' }}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>

          {/* Brands */}
          <div style={card({ padding: '20px' })}>
            <div style={{ fontSize: '12px', fontFamily: mono, color: C.textMuted, marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Brand</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {category.brands.map(brand => (
                <button key={brand} onClick={() => toggleBrand(brand)}
                  style={{
                    padding: '6px 12px', borderRadius: '100px', fontSize: '12px', cursor: 'pointer',
                    border: `1px solid ${selectedBrands.includes(brand) ? category.color : C.border}`,
                    background: selectedBrands.includes(brand) ? `${category.color}15` : 'transparent',
                    color: selectedBrands.includes(brand) ? category.color : C.textSecondary,
                    fontFamily: font, fontWeight: selectedBrands.includes(brand) ? 600 : 400,
                    transition: 'all 0.15s',
                  }}>
                  {brand}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div style={card({ padding: '20px' })}>
            <div style={{ fontSize: '12px', fontFamily: mono, color: C.textMuted, marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Price Range</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '13px', color: C.textSecondary }}>₹{priceRange[0].toLocaleString()}</span>
              <span style={{ fontSize: '13px', color: C.textSecondary }}>₹{priceRange[1].toLocaleString()}</span>
            </div>
            <input type="range" min={0} max={100000} step={500} value={priceRange[1]}
              onChange={e => setPriceRange([priceRange[0], parseInt(e.target.value)])}
              style={{ width: '100%', accentColor: category.color }} />
            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
              {[[0, 1000], [1000, 5000], [5000, 20000], [20000, 100000]].map(([min, max]) => (
                <button key={max} onClick={() => setPriceRange([min, max])}
                  style={{
                    flex: 1, padding: '5px 4px', borderRadius: '6px', fontSize: '10px', cursor: 'pointer',
                    border: `1px solid ${priceRange[0] === min && priceRange[1] === max ? category.color : C.border}`,
                    background: priceRange[0] === min && priceRange[1] === max ? `${category.color}15` : 'transparent',
                    color: priceRange[0] === min && priceRange[1] === max ? category.color : C.textMuted,
                    fontFamily: font,
                  }}>
                  {max >= 100000 ? '20k+' : max >= 20000 ? '5k-20k' : max >= 5000 ? '1k-5k' : '<1k'}
                </button>
              ))}
            </div>
          </div>

          {/* Min Rating */}
          <div style={card({ padding: '20px' })}>
            <div style={{ fontSize: '12px', fontFamily: mono, color: C.textMuted, marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Minimum Rating</div>
            <div style={{ display: 'flex', gap: '8px' }}>
              {[0, 3, 3.5, 4, 4.5].map(r => (
                <button key={r} onClick={() => setMinRating(r)}
                  style={{
                    flex: 1, padding: '7px 4px', borderRadius: '8px', fontSize: '12px', cursor: 'pointer',
                    border: `1px solid ${minRating === r ? C.amber : C.border}`,
                    background: minRating === r ? 'rgba(245,158,11,0.1)' : 'transparent',
                    color: minRating === r ? C.amber : C.textMuted, fontFamily: font,
                  }}>
                  {r === 0 ? 'Any' : `${r}★`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: Search area */}
        <div>
          <div style={card({ padding: '28px', marginBottom: '24px' })}>
            <div style={{ fontSize: '15px', fontWeight: 600, marginBottom: '6px' }}>Current Search</div>
            <div style={{ fontSize: '13px', color: C.textSecondary, fontFamily: mono, background: C.bgElevated, padding: '12px 16px', borderRadius: '10px', marginBottom: '20px', lineHeight: 1.6 }}>
              {buildQuery()}
            </div>

            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '13px', color: C.textMuted, marginBottom: '8px' }}>Or describe exactly what you want:</div>
              <textarea
                value={customText}
                onChange={e => setCustomText(e.target.value)}
                placeholder={`Describe what you're looking for in ${category.label}...`}
                rows={4}
                style={{
                  width: '100%', background: C.bgElevated, border: `1px solid ${C.border}`,
                  borderRadius: '10px', padding: '12px 16px', color: C.textPrimary,
                  fontSize: '14px', fontFamily: font, resize: 'vertical', outline: 'none',
                }}
                onFocus={e => e.target.style.borderColor = category.color}
                onBlur={e => e.target.style.borderColor = C.border}
              />
            </div>

            <button onClick={handleSearch} disabled={loading}
              style={{ ...btn(category.color), width: '100%', justifyContent: 'center', padding: '14px', fontSize: '15px', opacity: loading ? 0.7 : 1 }}>
              {loading ? '⏳ Searching...' : `⚡ Find ${category.label} Products`}
            </button>
          </div>

          {/* Quick picks */}
          <div>
            <div style={{ fontSize: '13px', color: C.textMuted, marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: mono }}>Quick Pick Subcategory</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '10px' }}>
              {category.subs.map(sub => (
                <button key={sub}
                  onClick={() => { setSelectedSub(sub); setCustomText(''); }}
                  style={{
                    padding: '14px 12px', borderRadius: '12px', cursor: 'pointer', textAlign: 'center',
                    border: `1px solid ${selectedSub === sub ? category.color : C.border}`,
                    background: selectedSub === sub ? `${category.color}15` : C.bgCard,
                    color: selectedSub === sub ? category.color : C.textSecondary,
                    fontSize: '13px', fontWeight: 500, fontFamily: font, transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { if (selectedSub !== sub) { e.currentTarget.style.borderColor = C.borderBright; e.currentTarget.style.background = C.bgHover } }}
                  onMouseLeave={e => { if (selectedSub !== sub) { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.background = C.bgCard } }}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── PAGE 4: TEXT PASTE MODE ──────────────────────────────────────────────────
function TextModePage({ onBack, onResults }) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [activePreset, setActivePreset] = useState(null)

  const handleSearch = async () => {
    if (text.trim().length < 20) return
    setLoading(true)
    try {
      const data = await recommendAds({ text, topK: 20 })
      onResults(data, null)
    } catch (e) {
      alert('API error — make sure backend is running')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', fontFamily: font }}>
      <PageHeader title="Smart Article Paste" subtitle="Paste any article and AI finds the most relevant products" onBack={onBack} />

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 48px' }}>

        {/* Presets */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{ fontSize: '12px', fontFamily: mono, color: C.textMuted, marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Demo Articles</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {DEMO_PRESETS.map((p, i) => (
              <button key={i}
                onClick={() => { setText(p.text); setActivePreset(i) }}
                style={{
                  padding: '8px 16px', borderRadius: '100px', fontSize: '13px', cursor: 'pointer',
                  border: `1px solid ${activePreset === i ? C.accent : C.border}`,
                  background: activePreset === i ? C.accentGlow : 'transparent',
                  color: activePreset === i ? C.accent : C.textSecondary,
                  fontFamily: font, fontWeight: activePreset === i ? 600 : 400, transition: 'all 0.15s',
                }}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div style={card({ padding: '28px' })}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <label style={{ fontSize: '14px', fontWeight: 600 }}>Article / Webpage Content</label>
            <span style={{ fontSize: '12px', fontFamily: mono, color: text.length < 20 ? C.red : C.textMuted }}>
              {text.length} chars {text.length < 20 && `(${20 - text.length} more needed)`}
            </span>
          </div>

          <textarea
            value={text}
            onChange={e => { setText(e.target.value); setActivePreset(null) }}
            placeholder="Paste your article, blog post, or webpage text here...

The AI will read it, extract key themes and keywords, then find the most semantically relevant products from 8,790+ Amazon listings."
            rows={14}
            style={{
              width: '100%', background: C.bgElevated, border: `1px solid ${C.border}`,
              borderRadius: '12px', padding: '16px', color: C.textPrimary,
              fontSize: '14px', fontFamily: font, resize: 'vertical', outline: 'none',
              lineHeight: 1.7, marginBottom: '20px',
            }}
            onFocus={e => e.target.style.borderColor = C.accent}
            onBlur={e => e.target.style.borderColor = C.border}
          />

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button onClick={handleSearch} disabled={loading || text.length < 20}
              style={{
                ...btn(C.accent), flex: 1, justifyContent: 'center', padding: '14px', fontSize: '15px',
                opacity: text.length < 20 || loading ? 0.5 : 1,
                cursor: text.length < 20 || loading ? 'not-allowed' : 'pointer',
              }}>
              {loading ? '⏳ Analyzing...' : '⚡ Find Relevant Products'}
            </button>
            {text && (
              <button onClick={() => { setText(''); setActivePreset(null) }}
                style={{ ...btn(C.accent, true), padding: '14px 20px' }}>
                Clear
              </button>
            )}
          </div>
          <div style={{ marginTop: '12px', fontSize: '12px', color: C.textMuted }}>
            Tip: Press <kbd style={{ background: C.bgElevated, border: `1px solid ${C.border}`, padding: '2px 6px', borderRadius: '4px', fontFamily: mono }}>Ctrl+Enter</kbd> to search
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── PAGE 5: RESULTS ──────────────────────────────────────────────────────────
function ResultsPage({ result, category, onBack, onNewSearch }) {
  const [filter, setFilter] = useState('')
  const [sortBy, setSortBy] = useState('relevance')

  const ads = result.ads.filter(a =>
    filter === '' || a.title.toLowerCase().includes(filter.toLowerCase()) || a.category.toLowerCase().includes(filter.toLowerCase())
  ).sort((a, b) => {
    if (sortBy === 'price_asc') return a.price - b.price
    if (sortBy === 'price_desc') return b.price - a.price
    if (sortBy === 'rating') return b.rating - a.rating
    return b.relevance_score - a.relevance_score
  })

  return (
    <div style={{ minHeight: '100vh', fontFamily: font }}>
      <PageHeader
        title={`${result.ads.length} Products Found`}
        subtitle={`Keywords: ${result.extracted_keywords.slice(0, 5).join(', ')}`}
        onBack={onBack}
        color={category?.color}
      />

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 48px' }}>

        {/* Stats bar */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '28px' }}>
          {[
            { icon: '⚡', label: 'Processed in', value: `${result.processing_time_ms}ms`, color: C.green },
            { icon: '📦', label: 'Products ranked', value: result.ads.length, color: C.accent },
            { icon: '📝', label: 'Text analyzed', value: `${result.text_length.toLocaleString()} chars`, color: C.purple },
            { icon: '🏷️', label: 'Categories', value: result.categories_found.length, color: C.amber },
          ].map((s, i) => (
            <div key={i} style={{ ...card({ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '12px', flex: '1 1 180px' }) }}>
              <span style={{ fontSize: '20px' }}>{s.icon}</span>
              <div>
                <div style={{ fontSize: '11px', color: C.textMuted }}>{s.label}</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: s.color, fontFamily: mono }}>{s.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '28px', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text" placeholder="🔍 Filter results..."
            value={filter} onChange={e => setFilter(e.target.value)}
            style={{
              flex: 1, minWidth: '200px', background: C.bgCard, border: `1px solid ${C.border}`,
              borderRadius: '10px', padding: '10px 16px', color: C.textPrimary,
              fontSize: '14px', fontFamily: font, outline: 'none',
            }}
            onFocus={e => e.target.style.borderColor = C.accent}
            onBlur={e => e.target.style.borderColor = C.border}
          />
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}
            style={{
              background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: '10px',
              padding: '10px 16px', color: C.textPrimary, fontSize: '14px',
              fontFamily: font, outline: 'none', cursor: 'pointer',
            }}>
            <option value="relevance">Sort: Most Relevant</option>
            <option value="price_asc">Sort: Price Low → High</option>
            <option value="price_desc">Sort: Price High → Low</option>
            <option value="rating">Sort: Highest Rated</option>
          </select>
          <button onClick={onNewSearch} style={{ ...btn(C.accent, true) }}>
            + New Search
          </button>
        </div>

        {/* Keyword pills */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '28px' }}>
          <span style={{ fontSize: '12px', color: C.textMuted, alignSelf: 'center' }}>Matched:</span>
          {result.extracted_keywords.map(kw => (
            <span key={kw} style={{ fontSize: '12px', padding: '4px 12px', borderRadius: '100px', background: C.accentGlow, color: C.accent, border: `1px solid rgba(59,130,246,0.2)` }}>{kw}</span>
          ))}
        </div>

        {/* Results grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
          {ads.map((ad, i) => (
            <ResultCard key={ad.id} ad={ad} index={i} category={category} />
          ))}
        </div>

        {ads.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px', color: C.textMuted }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
            <div style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px', color: C.textSecondary }}>No results match your filter</div>
            <button onClick={() => setFilter('')} style={{ ...btn(C.accent, true), marginTop: '16px' }}>Clear Filter</button>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── RESULT CARD ──────────────────────────────────────────────────────────────
function ResultCard({ ad, index, category }) {
  const [hovered, setHovered] = useState(false)
  const [imgErr, setImgErr] = useState(false)
  const color = category?.color || C.accent
  const scoreColor = ad.relevance_score >= 70 ? C.green : ad.relevance_score >= 50 ? C.accent : C.amber

  const EMOJIS = { Electronics:'🎧', Sports:'🏃', Kitchen:'🍳', Travel:'✈️', Gaming:'🎮', Outdoors:'🏕️', Clothing:'👕', Beauty:'✨', Watches:'⌚', Toys:'🧸', 'Books & Reading':'📚', 'Health & Wellness':'💊' }

  return (
    <div
      className="fade-up"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...card({ display: 'flex', flexDirection: 'column', overflow: 'hidden' }),
        animationDelay: `${index * 50}ms`,
        border: `1px solid ${hovered ? C.borderBright : C.border}`,
        transform: hovered ? 'translateY(-4px)' : 'none',
        boxShadow: hovered ? `0 12px 40px rgba(0,0,0,0.4)` : 'none',
        transition: 'all 0.2s',
      }}
    >
      {/* Image */}
      <div style={{ height: '180px', position: 'relative', overflow: 'hidden', background: C.bgElevated }}>
        {!imgErr ? (
          <img src={ad.image} alt={ad.title} onError={() => setImgErr(true)}
            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.9)', transition: 'transform 0.3s', transform: hovered ? 'scale(1.05)' : 'scale(1)' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px' }}>
            {EMOJIS[ad.category] || '📦'}
          </div>
        )}
        {/* Rank badge */}
        <div style={{ position: 'absolute', top: '10px', left: '10px', background: index === 0 ? C.accent : 'rgba(0,0,0,0.7)', color: '#fff', borderRadius: '6px', padding: '4px 8px', fontSize: '11px', fontWeight: 700, fontFamily: mono, backdropFilter: 'blur(8px)' }}>
          #{index + 1}
        </div>
        {/* Sponsored */}
        <div style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(0,0,0,0.7)', color: C.textMuted, borderRadius: '6px', padding: '3px 8px', fontSize: '10px', backdropFilter: 'blur(8px)', letterSpacing: '0.05em' }}>
          SPONSORED
        </div>
        {/* Category */}
        <div style={{ position: 'absolute', bottom: '10px', left: '10px', background: `${color}20`, color: color, border: `1px solid ${color}40`, borderRadius: '6px', padding: '3px 8px', fontSize: '10px', fontWeight: 600, backdropFilter: 'blur(8px)' }}>
          {ad.category}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '11px', color: C.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{ad.brand}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ color: C.amber, fontSize: '12px' }}>★</span>
            <span style={{ fontSize: '12px', color: C.textSecondary, fontFamily: mono }}>{ad.rating}</span>
          </div>
        </div>

        <div style={{ fontSize: '14px', fontWeight: 700, lineHeight: 1.35, color: C.textPrimary }}>
          {ad.title.length > 60 ? ad.title.slice(0, 60) + '...' : ad.title}
        </div>

        <div style={{ fontSize: '12px', color: C.textSecondary, lineHeight: 1.6, flex: 1 }}>
          {ad.description.length > 90 ? ad.description.slice(0, 90) + '...' : ad.description}
        </div>

        {/* Keywords */}
        {ad.matched_keywords?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {ad.matched_keywords.slice(0, 3).map(kw => (
              <span key={kw} style={{ fontSize: '10px', padding: '3px 8px', borderRadius: '100px', background: C.accentGlow, color: C.accent, border: `1px solid rgba(59,130,246,0.2)` }}>{kw}</span>
            ))}
          </div>
        )}

        {/* Relevance bar */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
            <span style={{ fontSize: '11px', color: C.textMuted }}>Relevance</span>
            <span style={{ fontSize: '11px', fontFamily: mono, fontWeight: 700, color: scoreColor }}>{ad.relevance_score}%</span>
          </div>
          <div style={{ height: '3px', background: C.border, borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${ad.relevance_score}%`, background: `linear-gradient(90deg, ${scoreColor}88, ${scoreColor})`, borderRadius: '4px', transition: 'width 0.8s cubic-bezier(0.16,1,0.3,1)' }} />
          </div>
        </div>

        {/* Price + CTA */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '4px' }}>
          <span style={{ fontSize: '16px', fontWeight: 800, color: C.textPrimary }}>
            ₹{ad.price.toLocaleString('en-IN')}
          </span>
          <button style={{ ...btn(color), padding: '8px 14px', fontSize: '12px' }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
            {ad.cta}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
function PageHeader({ title, subtitle, onBack, color = C.accent }) {
  return (
    <div style={{ borderBottom: `1px solid ${C.border}`, background: C.bgCard, padding: '0 48px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', height: '72px', display: 'flex', alignItems: 'center', gap: '20px' }}>
        <button onClick={onBack}
          style={{ background: 'transparent', border: `1px solid ${C.border}`, color: C.textSecondary, borderRadius: '8px', padding: '8px 14px', cursor: 'pointer', fontSize: '13px', fontFamily: font, display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = C.borderBright; e.currentTarget.style.color = C.textPrimary }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.textSecondary }}>
          ← Back
        </button>
        <div style={{ width: '1px', height: '32px', background: C.border }} />
        <div>
          <div style={{ fontWeight: 700, fontSize: '16px', color: C.textPrimary }}>{title}</div>
          {subtitle && <div style={{ fontSize: '12px', color: C.textMuted, marginTop: '2px' }}>{subtitle}</div>}
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: C.green }} />
          <span style={{ fontSize: '12px', color: C.textMuted }}>SemanticAds</span>
        </div>
      </div>
    </div>
  )
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState('landing')
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [result, setResult] = useState(null)
  const [stats, setStats] = useState(null)

  useEffect(() => {
    fetch('/api/stats').then(r => r.json()).then(setStats).catch(() => {})
  }, [])

  const handleResults = (data, cat) => {
    setResult(data)
    setSelectedCategory(cat)
    setPage('results')
  }

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div style={{ minHeight: '100vh', background: C.bg, fontFamily: font }}>
        {page === 'landing' && (
          <LandingPage stats={stats} onStart={() => setPage('categories')} />
        )}
        {page === 'categories' && (
          <CategoryPage
            onBack={() => setPage('landing')}
            onSelect={(cat) => { setSelectedCategory(cat); setPage('browse') }}
            onTextMode={() => setPage('text')}
          />
        )}
        {page === 'browse' && selectedCategory && (
          <BrowsePage
            category={selectedCategory}
            onBack={() => setPage('categories')}
            onResults={handleResults}
          />
        )}
        {page === 'text' && (
          <TextModePage
            onBack={() => setPage('categories')}
            onResults={handleResults}
          />
        )}
        {page === 'results' && result && (
          <ResultsPage
            result={result}
            category={selectedCategory}
            onBack={() => setPage(selectedCategory ? 'browse' : 'text')}
            onNewSearch={() => setPage('categories')}
          />
        )}
      </div>
    </>
  )
}