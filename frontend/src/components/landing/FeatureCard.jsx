import Button from "../ui/Button.jsx";

export default function FeatureCard({
  fandom,
  onToggleFollow,
  busy = false,
}) {
  return (
    <div className="rounded-2xl bg-[#110e1d] border border-[#241e3c] p-3 flex flex-col justify-between hover:border-purple-500/40 transition">
      <div>
        <div
          className={`relative h-36 rounded-xl bg-gradient-to-br ${fandom.gradient} p-3 flex items-start`}
        >
          <span className="rounded-full bg-black/45 backdrop-blur-sm px-2.5 py-1 text-[11px] font-medium text-white">
            {fandom.trend}
          </span>
        </div>

        <div className="px-1 pt-4 pb-3">
          <h3 className="text-base font-semibold text-white">
            {fandom.group_name}
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            {fandom.fansLabel}
          </p>
        </div>
      </div>

      <div className="px-1 pb-1">
        <Button
          variant={fandom.is_member ? "secondary" : "primary"}
          className="px-4 py-1.5 text-xs"
          disabled={busy}
          onClick={() => onToggleFollow(fandom)}
        >
          {fandom.is_member ? "Following" : "Follow"}
        </Button>
      </div>
    </div>
  );
}
