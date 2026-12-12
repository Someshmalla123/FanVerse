export default function Input({
  id,
  label,
  error,
  type = "text",
  className = "",
  leftIcon = null,
  rightElement = null,
  ...props
}) {
  const errorId = error && id ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-slate-700">
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
            {leftIcon}
          </div>
        )}
        <input
          id={id}
          type={type}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={`min-h-11 w-full rounded-lg border bg-white py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
            leftIcon ? "pl-10" : "pl-3.5"
          } ${rightElement ? "pr-11" : "pr-3.5"} ${
            error
              ? "border-red-500 focus:border-red-500 focus:ring-red-200"
              : "border-slate-200 focus:border-brand-600 focus:ring-brand-100"
          } ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute inset-y-0 right-2 flex items-center">
            {rightElement}
          </div>
        )}
      </div>
      {error && (
        <p id={errorId} className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
