export default function StatsBar({ result }) {
  if (!result) return null

  const { ads, extracted_keywords, processing_time_ms, text_length, categories_found } = result

  return (
    <div
      className="rounded-xl px-5 py-4 mb-6"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
      }}
    >
      <div className="flex flex-wrap gap-6 items-center">
        <div className="flex items-center gap-2">
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: '#00FFA3', boxShadow: '0 0 6px #00FFA3' }}
          />
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Processed in{' '}
            <span className="font-mono-custom font-bold" style={{ color: '#00FFA3' }}>
              {processing_time_ms}ms
            </span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: 'var(--accent)', boxShadow: '0 0 6px var(--accent)' }}
          />
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            <span className="font-mono-custom font-bold" style={{ color: 'var(--accent)' }}>
              {ads.length}
            </span>{' '}
            ads ranked
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: '#7B8CFF', boxShadow: '0 0 6px #7B8CFF' }}
          />
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            <span className="font-mono-custom font-bold" style={{ color: '#7B8CFF' }}>
              {text_length.toLocaleString()}
            </span>{' '}
            chars analyzed
          </span>
        </div>

        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div
            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{ background: '#FFB347', boxShadow: '0 0 6px #FFB347' }}
          />
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Keywords:{' '}
            <span className="font-mono-custom" style={{ color: '#FFB347' }}>
              {extracted_keywords.slice(0, 8).join(' · ')}
            </span>
          </span>
        </div>
      </div>
    </div>
  )
}