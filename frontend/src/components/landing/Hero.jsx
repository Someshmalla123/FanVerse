import { Link } from "react-router-dom";
import Container from "../layout/Container.jsx";
import Button from "../ui/Button.jsx";

export default function Hero() {
  return (
    <section className="relative overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24">
      <div className="pointer-events-none absolute -top-32 right-0 h-[420px] w-[420px] rounded-full bg-purple-600/20 blur-3xl" />
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-block rounded-full border border-purple-500/30 bg-purple-500/10 px-3.5 py-1 text-[11px] font-semibold tracking-widest text-purple-300 uppercase">
              The Ultimate Fan Universe
            </span>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
              Your fandom.
              <br />
              <span className="bg-gradient-to-r from-white via-purple-200 to-fuchsia-400 bg-clip-text text-transparent">
                Your universe.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-400 max-w-xl leading-relaxed">
              Follow the fandoms you love, vote in live polls, join events and
              earn badges with 2.4 million fans worldwide.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/register">
                <Button variant="primary" className="px-6 py-3 text-sm">
                  Enter the Fanverse
                </Button>
              </Link>
              <a href="#trending">
                <Button variant="secondary" className="px-6 py-3 text-sm">
                  Watch trailer
                </Button>
              </a>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <div className="flex -space-x-2">
                <span className="w-6 h-6 rounded-full bg-purple-500 ring-2 ring-[#08070f]" />
                <span className="w-6 h-6 rounded-full bg-fuchsia-500 ring-2 ring-[#08070f]" />
                <span className="w-6 h-6 rounded-full bg-cyan-400 ring-2 ring-[#08070f]" />
                <span className="w-6 h-6 rounded-full bg-emerald-400 ring-2 ring-[#08070f]" />
              </div>
              <p className="text-xs text-zinc-400">
                Join <span className="text-zinc-200 font-medium">2.4M fans</span>{" "}
                already inside
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-500 shadow-2xl shadow-purple-900/40 min-h-[340px] flex flex-col justify-between overflow-hidden border border-white/15">
              <div className="flex justify-end">
                <div className="rounded-2xl bg-black/30 backdrop-blur-md border border-white/15 px-4 py-2.5 text-right">
                  <div className="text-2xl font-bold text-white leading-none">
                    2.4M
                  </div>
                  <div className="text-[11px] text-purple-200 mt-1">
                    Active fans
                  </div>
                </div>
              </div>

              <div className="my-4 flex items-center justify-center">
                <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full border border-white/25 bg-white/5 backdrop-blur-[2px]" />
              </div>

              <div>
                <div className="text-[11px] font-semibold tracking-widest uppercase text-purple-200/90">
                  Trending Now
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-white mt-0.5">
                  Stellar Saga
                </div>
                <div className="text-xs text-purple-100/85 mt-1">
                  182K fans · +12% this week
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
