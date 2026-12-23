export function HeroSkeleton() {
  return (
    <div className="glass p-6 sm:p-8 animate-pulse" aria-busy="true" aria-label="Loading current conditions">
      <div className="h-5 w-48 rounded-full bg-white/20" />
      <div className="mt-6 flex items-center gap-6">
        <div className="h-24 w-24 rounded-full bg-white/20" />
        <div className="space-y-3">
          <div className="h-16 w-40 rounded-2xl bg-white/20" />
          <div className="h-4 w-56 rounded-full bg-white/15" />
        </div>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-20 rounded-2xl bg-white/10" />
        ))}
      </div>
    </div>
  );
}

export function PanelSkeleton({ height = 160 }: { height?: number }) {
  return <div className="glass animate-pulse" style={{ height }} aria-hidden="true" />;
}
