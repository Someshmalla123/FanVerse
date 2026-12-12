export function FanverseLogo({ size = "md" }) {
  const boxSize = size === "sm" ? "w-7 h-7 text-xs" : "w-8 h-8 text-sm";
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${boxSize} rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-500 flex items-center justify-center font-bold text-white shadow-lg shadow-purple-500/30`}
      >
        F
      </span>
      <span className="font-semibold text-white tracking-tight text-lg">
        Fanverse
      </span>
    </span>
  );
}

export function EyeIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12s3.75-6.75 9.75-6.75S21.75 12 21.75 12s-3.75 6.75-9.75 6.75S2.25 12 2.25 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function EyeOffIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.58 10.58a3 3 0 004.24 4.24M9.88 5.09A9.77 9.77 0 0112 4.88c6 0 9.75 7.12 9.75 7.12a16.8 16.8 0 01-3.36 4.41M6.61 6.61A16.77 16.77 0 002.25 12s3.75 7.12 9.75 7.12c1.61 0 3.12-.39 4.46-1.06" />
    </svg>
  );
}
