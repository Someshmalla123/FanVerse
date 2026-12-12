const variants = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 shadow-xs",
  outline:
    "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs",
  ghost: "text-slate-700 hover:bg-slate-100",
};

export default function Button({
  as: Component = "button",
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
