/**
 * Skeleton – dark-theme shimmer placeholder.
 *
 * Usage:
 *   <Skeleton className="h-6 w-32" />
 *   <Skeleton className="h-40 w-full" />
 */
const Skeleton = ({ className = "" }) => (
  <div className={`relative overflow-hidden rounded-lg bg-white/8 ${className}`}>
    <div
      className="absolute inset-0"
      style={{
        background:
          "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.07) 50%, transparent 100%)",
        backgroundSize: "200% 100%",
        animation: "sk-sweep 1.6s linear infinite",
      }}
    />
    <style>{`
      @keyframes sk-sweep {
        from { background-position: -200% 0; }
        to   { background-position:  200% 0; }
      }
    `}</style>
  </div>
);

export const SkeletonCard = () => (
  <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
    <div className="flex justify-between items-center">
      <Skeleton className="h-8 w-8 rounded-xl" />
      <Skeleton className="h-4 w-10" />
    </div>
    <Skeleton className="h-8 w-28" />
    <Skeleton className="h-4 w-20" />
  </div>
);

export default Skeleton;
