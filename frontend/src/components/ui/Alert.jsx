export default function Alert({ type = "error", message }) {
  if (!message) return null;

  const styles =
    type === "success"
      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
      : "bg-rose-500/10 border-rose-500/30 text-rose-300";

  return (
    <div className={`rounded-xl border px-3.5 py-2.5 text-xs ${styles}`}>
      {message}
    </div>
  );
}
