import { Link } from "react-router-dom";
import { DeskFlowLogo } from "../ui/Icons";

const highlights = [
  "Unified ticket inbox",
  "Smart priorities and assignment",
  "Team announcements and updates",
];

function CheckIcon() {
  return (
    <svg
      className="h-3 w-3 text-white"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export default function AuthCard({
  headerIcon = null,
  title,
  subtitle,
  children,
  footer,
}) {
  return (
    <div className="flex min-h-screen flex-col bg-white lg:flex-row">
      {/* Left branded panel */}
      <aside className="relative flex flex-col justify-between overflow-hidden bg-brand-700 px-8 py-10 text-white sm:px-12 lg:w-[42%] lg:py-12">
        {/* Decorative background circles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/5"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-white/5"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-8 bottom-24 h-36 w-36 rounded-full bg-white/5"
        />

        <Link
          to="/"
          className="relative z-10 inline-flex w-fit items-center gap-2.5 text-xl font-bold tracking-tight text-white"
        >
          <DeskFlowLogo className="h-7 w-7 text-white" />
          <span>DeskFlow</span>
        </Link>

        <div className="relative z-10 my-12 lg:my-0">
          <h2 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
            Manage tickets,
            <br />
            delight customers.
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-blue-100/90 sm:text-base">
            Track, assign and resolve every request in one place.
          </p>

          <ul className="mt-8 space-y-3.5 text-sm text-blue-50">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <CheckIcon />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-blue-200/80">
          &copy; {new Date().getFullYear()} DeskFlow. All rights reserved.
        </p>
      </aside>

      {/* Right form panel */}
      <main className="flex flex-1 items-center justify-center bg-white px-6 py-12 sm:px-10">
        <div className="w-full max-w-[360px]">
          {headerIcon && (
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
              {headerIcon}
            </div>
          )}
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-7">{children}</div>
          {footer && (
            <div className="mt-6 text-center text-xs text-slate-500">
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
