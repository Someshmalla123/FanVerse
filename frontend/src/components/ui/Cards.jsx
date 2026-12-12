export function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-2xl bg-[#120f20] border border-[#261f3f] ${className}`}
    >
      {children}
    </div>
  );
}
