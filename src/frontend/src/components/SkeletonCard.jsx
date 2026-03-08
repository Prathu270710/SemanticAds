export default function SkeletonCard() {
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
      }}
    >
      <div className="skeleton h-44 w-full" />
      <div className="p-4 space-y-3">
        <div className="flex justify-between items-center">
          <div className="skeleton h-3 w-16" />
          <div className="skeleton h-3 w-20" />
        </div>
        <div className="space-y-2">
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-4/5" />
        </div>
        <div className="space-y-1.5">
          <div className="skeleton h-3 w-full" />
          <div className="skeleton h-3 w-full" />
          <div className="skeleton h-3 w-3/4" />
        </div>
        <div className="flex gap-2">
          <div className="skeleton h-5 w-16 rounded-full" />
          <div className="skeleton h-5 w-20 rounded-full" />
          <div className="skeleton h-5 w-14 rounded-full" />
        </div>
        <div className="flex justify-between items-center pt-1">
          <div className="skeleton h-5 w-20" />
          <div className="skeleton h-8 w-24 rounded-lg" />
        </div>
      </div>
    </div>
  )
}

export function SkeletonGrid({ count = 10 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            animationDelay: `${i * 60}ms`,
            opacity: 0,
            animation: `fadeInUp 0.3s ${i * 40}ms ease forwards`
          }}
        >
          <SkeletonCard />
        </div>
      ))}
    </div>
  )
}