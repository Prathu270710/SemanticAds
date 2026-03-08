// ─────────────────────────────────────────────────────────────────────────────
// SemanticAds Chrome Extension — content.js
// Reads any webpage, sends to NLP backend, injects contextual ads
// ─────────────────────────────────────────────────────────────────────────────

const API_BASE = 'http://localhost:8000'

// Don't run on localhost itself
if (!window.location.href.includes('localhost')) {

  // ── Extract readable text from the page ──────────────────────────────────
  function extractText() {
    const tags = document.querySelectorAll('p, h1, h2, h3, article, section, main')
    const text = Array.from(tags)
      .map(el => el.innerText)
      .filter(t => t && t.length > 30)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 3000)
    return text
  }

  // ── Create the floating ad panel ─────────────────────────────────────────
  function createPanel() {
    // Remove existing panel if any
    const existing = document.getElementById('semanticads-panel')
    if (existing) existing.remove()

    const panel = document.createElement('div')
    panel.id = 'semanticads-panel'
    panel.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 300px;
      max-height: 82vh;
      overflow-y: auto;
      background: #0C1020;
      border: 1px solid #1E2D45;
      border-radius: 16px;
      z-index: 2147483647;
      font-family: 'Segoe UI', system-ui, sans-serif;
      box-shadow: 0 20px 60px rgba(0,0,0,0.6);
      scrollbar-width: thin;
      scrollbar-color: #1E2D45 #0C1020;
    `

    panel.innerHTML = `
      <!-- Header -->
      <div style="
        padding: 14px 16px;
        border-bottom: 1px solid #1E2D45;
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: #111827;
        border-radius: 16px 16px 0 0;
        position: sticky;
        top: 0;
        z-index: 10;
      ">
        <div style="display:flex;align-items:center;gap:8px">
          <div style="
            width: 24px;
            height: 24px;
            border-radius: 6px;
            background: #3B82F6;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: 800;
            color: white;
          ">S</div>
          <div>
            <div style="color:#F1F5F9;font-size:13px;font-weight:700;line-height:1">SemanticAds</div>
            <div style="color:#475569;font-size:10px;line-height:1;margin-top:2px">Contextual Engine</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:10px">
          <div style="
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: #10B981;
            box-shadow: 0 0 6px #10B981;
            animation: sa-pulse 2s infinite;
          "></div>
          <button id="sa-close-btn" style="
            background: transparent;
            border: none;
            color: #475569;
            cursor: pointer;
            font-size: 20px;
            line-height: 1;
            padding: 0;
            display: flex;
            align-items: center;
          ">×</button>
        </div>
      </div>

      <!-- Page info -->
      <div id="sa-page-info" style="
        padding: 10px 16px;
        background: rgba(59,130,246,0.05);
        border-bottom: 1px solid #1E2D45;
        font-size: 11px;
        color: #475569;
      ">
        📄 Analyzing: <span style="color:#94A3B8">${document.title.slice(0, 40)}...</span>
      </div>

      <!-- Keywords section -->
      <div style="padding: 12px 16px; border-bottom: 1px solid #1E2D45;">
        <div style="
          color: #475569;
          font-size: 10px;
          margin-bottom: 8px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          display: flex;
          justify-content: space-between;
        ">
          <span>Detected Keywords</span>
          <span id="sa-processing-time" style="color:#10B981"></span>
        </div>
        <div id="sa-kw-pills" style="display:flex;flex-wrap:wrap;gap:5px">
          <div style="color:#475569;font-size:12px;display:flex;align-items:center;gap:6px">
            <div style="
              width:12px;height:12px;border-radius:50%;
              border:2px solid #3B82F6;
              border-top-color:transparent;
              animation:sa-spin 0.8s linear infinite;
            "></div>
            Analyzing page...
          </div>
        </div>
      </div>

      <!-- Ads section -->
      <div style="padding: 12px 16px;">
        <div style="
          color: #475569;
          font-size: 10px;
          margin-bottom: 12px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          display: flex;
          justify-content: space-between;
          align-items: center;
        ">
          <span>Contextual Matches</span>
          <span id="sa-ad-count" style="color:#3B82F6;font-weight:700"></span>
        </div>
        <div id="sa-ad-list">
          <div style="
            color:#475569;font-size:12px;
            display:flex;align-items:center;gap:8px;
            padding:8px 0;
          ">
            <div style="
              width:14px;height:14px;border-radius:50%;
              border:2px solid #3B82F6;
              border-top-color:transparent;
              animation:sa-spin 0.8s linear infinite;
            "></div>
            Loading contextual ads...
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div style="
        padding: 10px 16px;
        border-top: 1px solid #1E2D45;
        font-size: 10px;
        color: #475569;
        display: flex;
        justify-content: space-between;
        align-items: center;
      ">
        <span>🔒 No cookies · No tracking</span>
        <span style="color:#374151">SemanticAds v1.0</span>
      </div>

      <style>
        @keyframes sa-spin { to { transform: rotate(360deg); } }
        @keyframes sa-pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes sa-fadeUp {
          from { opacity:0; transform:translateY(8px); }
          to { opacity:1; transform:translateY(0); }
        }
        #semanticads-panel::-webkit-scrollbar { width: 4px; }
        #semanticads-panel::-webkit-scrollbar-track { background: #0C1020; }
        #semanticads-panel::-webkit-scrollbar-thumb { background: #1E2D45; border-radius: 4px; }
      </style>
    `

    document.body.appendChild(panel)

    // Close button
    document.getElementById('sa-close-btn').addEventListener('click', () => {
      panel.style.transition = 'opacity 0.2s, transform 0.2s'
      panel.style.opacity = '0'
      panel.style.transform = 'translateY(10px)'
      setTimeout(() => panel.remove(), 200)
    })
  }

  // ── Render keywords ───────────────────────────────────────────────────────
  function renderKeywords(keywords, timeMs) {
    const kwContainer = document.getElementById('sa-kw-pills')
    if (!kwContainer) return

    kwContainer.innerHTML = keywords.slice(0, 8).map(kw => `
      <span style="
        background: rgba(59,130,246,0.1);
        color: #60A5FA;
        border: 1px solid rgba(59,130,246,0.2);
        padding: 3px 10px;
        border-radius: 100px;
        font-size: 11px;
        font-weight: 500;
      ">${kw}</span>
    `).join('')

    const timeEl = document.getElementById('sa-processing-time')
    if (timeEl) timeEl.textContent = `${timeMs}ms`
  }

  // ── Render ad cards ───────────────────────────────────────────────────────
  function renderAds(ads) {
    const adList = document.getElementById('sa-ad-list')
    if (!adList) return

    const countEl = document.getElementById('sa-ad-count')
    if (countEl) countEl.textContent = `${ads.length} found`

    const CATEGORY_COLORS = {
      Electronics: '#3B82F6',
      Computers: '#6366F1',
      Gaming: '#8B5CF6',
      Sports: '#10B981',
      Outdoors: '#34D399',
      Kitchen: '#F59E0B',
      Home: '#F97316',
      Clothing: '#EC4899',
      Fashion: '#EC4899',
      Travel: '#FBBF24',
      Photography: '#F97316',
      'Books & Reading': '#84CC16',
      'Health & Wellness': '#10B981',
      Toys: '#A78BFA',
      Beauty: '#F472B6',
      Watches: '#FBBF24',
    }

    adList.innerHTML = ads.slice(0, 7).map((ad, i) => {
      const color = CATEGORY_COLORS[ad.category] || '#3B82F6'
      const scoreColor = ad.relevance_score >= 70 ? '#10B981' : ad.relevance_score >= 50 ? '#3B82F6' : '#F59E0B'

      return `
        <div style="
          background: #111827;
          border: 1px solid #1E2D45;
          border-radius: 10px;
          padding: 12px;
          margin-bottom: 10px;
          display: flex;
          gap: 10px;
          align-items: flex-start;
          cursor: pointer;
          animation: sa-fadeUp 0.3s ${i * 60}ms ease both;
          transition: border-color 0.15s, transform 0.15s;
        "
        onmouseover="this.style.borderColor='#2A4060';this.style.transform='translateY(-1px)'"
        onmouseout="this.style.borderColor='#1E2D45';this.style.transform='none'"
        >
          <!-- Image -->
          <div style="position:relative;flex-shrink:0">
            <img
              src="${ad.image}"
              onerror="this.src='https://placehold.co/48x40/111827/3B82F6?text=AD'"
              style="
                width: 48px;
                height: 40px;
                object-fit: cover;
                border-radius: 6px;
                display: block;
              "
            />
            <div style="
              position:absolute;
              top:-4px;left:-4px;
              background:${i === 0 ? '#3B82F6' : '#1E2D45'};
              color:white;
              font-size:9px;
              font-weight:700;
              padding:1px 4px;
              border-radius:4px;
              font-family:monospace;
            ">#${i + 1}</div>
          </div>

          <!-- Info -->
          <div style="flex:1;min-width:0">
            <div style="font-size:12px;font-weight:600;color:#F1F5F9;margin-bottom:2px;line-height:1.3">
              ${ad.title.length > 45 ? ad.title.slice(0, 45) + '...' : ad.title}
            </div>

            <div style="
              display:inline-block;
              font-size:9px;
              padding:2px 6px;
              border-radius:4px;
              background:${color}15;
              color:${color};
              border:1px solid ${color}30;
              margin-bottom:5px;
            ">${ad.category}</div>

            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
              <span style="font-size:12px;font-weight:700;color:#F1F5F9">
                ₹${ad.price.toLocaleString('en-IN')}
              </span>
              <div style="display:flex;align-items:center;gap:4px">
                <span style="font-size:10px;color:#F59E0B">★</span>
                <span style="font-size:10px;color:#94A3B8;font-family:monospace">${ad.rating}</span>
                <span style="
                  font-size:10px;
                  font-weight:700;
                  color:${scoreColor};
                  font-family:monospace;
                  margin-left:4px;
                ">${ad.relevance_score}%</span>
              </div>
            </div>

            <!-- Relevance bar -->
            <div style="height:2px;background:#1E2D45;border-radius:2px;margin-bottom:6px">
              <div style="
                height:100%;
                width:${ad.relevance_score}%;
                background:linear-gradient(90deg,${scoreColor}66,${scoreColor});
                border-radius:2px;
              "></div>
            </div>

            <!-- Matched keywords -->
            ${ad.matched_keywords && ad.matched_keywords.length > 0 ? `
              <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px">
                ${ad.matched_keywords.slice(0, 3).map(kw => `
                  <span style="
                    font-size:9px;padding:2px 6px;border-radius:100px;
                    background:rgba(59,130,246,0.08);color:#60A5FA;
                    border:1px solid rgba(59,130,246,0.15);
                  ">${kw}</span>
                `).join('')}
              </div>
            ` : ''}

            <!-- CTA -->
            <div style="
              display:inline-block;
              background:${color};
              color:white;
              font-size:10px;
              font-weight:600;
              padding:4px 10px;
              border-radius:5px;
              cursor:pointer;
            ">${ad.cta}</div>
          </div>
        </div>
      `
    }).join('')
  }

  // ── Render error state ────────────────────────────────────────────────────
  function renderError(message) {
    const adList = document.getElementById('sa-ad-list')
    const kwPills = document.getElementById('sa-kw-pills')
    if (adList) adList.innerHTML = `
      <div style="
        background:rgba(239,68,68,0.08);
        border:1px solid rgba(239,68,68,0.2);
        border-radius:8px;
        padding:12px;
        font-size:12px;
        color:#FCA5A5;
      ">
        ⚠️ ${message}
      </div>
    `
    if (kwPills) kwPills.innerHTML = `<span style="color:#475569;font-size:12px">Could not analyze page</span>`
  }

  // ── Main function ─────────────────────────────────────────────────────────
  async function runSemanticAds() {
    const text = extractText()

    if (!text || text.length < 50) {
      console.log('[SemanticAds] Not enough text on this page, skipping.')
      return
    }

    console.log('[SemanticAds] 📄 Extracted', text.length, 'chars from page')
    console.log('[SemanticAds] 🧠 Sending to NLP pipeline...')

    createPanel()

    try {
      const response = await fetch(`${API_BASE}/api/recommend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text, top_k: 8 })
      })

      if (!response.ok) {
        throw new Error(`API returned ${response.status}`)
      }

      const data = await response.json()

      console.log('[SemanticAds] ✅ Got', data.ads.length, 'ads in', data.processing_time_ms, 'ms')
      console.log('[SemanticAds] 🔑 Keywords:', data.extracted_keywords)
      console.log('[SemanticAds] 🏆 Top match:', data.ads[0]?.title, '—', data.ads[0]?.relevance_score + '%')

      renderKeywords(data.extracted_keywords, data.processing_time_ms)
      renderAds(data.ads)

    } catch (err) {
      console.error('[SemanticAds] ❌ Error:', err.message)
      renderError('Backend offline — run python main.py on port 8000')
    }
  }

  // ── Wait for page to load then run ───────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(runSemanticAds, 2000))
  } else {
    setTimeout(runSemanticAds, 2000)
  }
}