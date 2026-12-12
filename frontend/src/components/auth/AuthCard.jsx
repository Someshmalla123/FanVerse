import { Link } from "react-router-dom";
import { FanverseLogo } from "../ui/Icons.jsx";

export default function AuthCard({ mode = "login", title, subtitle, children }) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#08070f] text-white">
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#1f0d38] via-[#170b2b] to-[#0a0814] border-r border-white/5 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-purple-600/25 blur-3xl" />

        <Link to="/" className="relative z-10 w-fit">
          <FanverseLogo />
        </Link>

        <div className="relative z-10 max-w-md space-y-6">
          <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight leading-tight">
            Where fans become family.
          </h1>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Follow your fandoms, vote in live polls and earn badges alongside
            2.4 million fans.
          </p>

          <ul className="space-y-2.5 text-sm text-zinc-200/90 pt-2">
            <li className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
              Follow every fandom you love
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400" />
              Vote in live polls and earn points
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
              Join events and unlock badges
            </li>
          </ul>
        </div>

        <div className="relative z-10 rounded-2xl bg-black/35 border border-white/10 p-5 max-w-md backdrop-blur-sm">
          <p className="text-xs italic text-zinc-200">
            &ldquo;The first place that feels like my fandom actually lives.&rdquo;
          </p>
          <p className="text-[11px] text-zinc-400 mt-2">
            Mira Okafor · Level 12 · Stellar Saga
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden flex justify-center mb-4">
            <Link to="/">
              <FanverseLogo />
            </Link>
          </div>

          <div className="grid grid-cols-2 rounded-full bg-[#131022] border border-[#261f3f] p-1">
            <Link
              to="/login"
              className={`text-center py-2 rounded-full text-xs font-semibold transition ${
                mode === "login"
                  ? "bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white shadow"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Login
            </Link>
            <Link
              to="/register"
              className={`text-center py-2 rounded-full text-xs font-semibold transition ${
                mode === "register"
                  ? "bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white shadow"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Register
            </Link>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-white">{title}</h2>
            <p className="text-xs text-zinc-400 mt-1">{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
