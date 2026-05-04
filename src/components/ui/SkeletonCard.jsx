export default function SkeletonCard({ className = '' }) {
  return (
    <div className={`bg-card rounded-2xl overflow-hidden ${className}`}>
      <div className="shimmer h-44 w-full" />
      <div className="p-3 space-y-2">
        <div className="shimmer h-3 w-2/3 rounded" />
        <div className="shimmer h-4 w-full rounded" />
        <div className="shimmer h-3 w-1/2 rounded" />
        <div className="shimmer h-8 w-full rounded-lg mt-2" />
      </div>
    </div>
  );
}