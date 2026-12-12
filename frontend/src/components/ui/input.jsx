export default function Input({ label, id, className = "", ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-zinc-300">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full rounded-xl bg-[#131022] border border-[#261f3f] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition ${className}`}
        {...props}
      />
    </div>
  );
}
