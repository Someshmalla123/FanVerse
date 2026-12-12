import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";
import FeatureCard from "./FeatureCard";

const features = [
  {
    title: "Unified ticket inbox",
    description:
      "Collect customer emails, web requests, and internal issues in one organized, searchable queue.",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
        <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
      </svg>
    ),
  },
  {
    title: "Smart priorities and assignment",
    description:
      "Tag urgency levels and route every ticket to the right agent so critical requests never slip.",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 20V10" />
        <path d="M18 20V4" />
        <path d="M6 20v-4" />
      </svg>
    ),
  },
  {
    title: "Team announcements and updates",
    description:
      "Share status updates, internal handoff notes, and broadcast notices across your entire workspace.",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ),
  },
  {
    title: "Clear status tracking",
    description:
      "Move tickets smoothly from Open to In Progress and Resolved with full conversation history.",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
  },
  {
    title: "Role-based access",
    description:
      "Keep permissions clean across admins, agents, and users so everyone focuses on their own queue.",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    title: "Secure account sessions",
    description:
      "Protected with hashed passwords, HTTP-only authentication cookies, and fast password recovery.",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
];

const steps = [
  {
    step: "01",
    title: "Capture every request",
    description:
      "New support issues land automatically in your unified DeskFlow inbox with clear requester details.",
  },
  {
    step: "02",
    title: "Prioritize and assign",
    description:
      "Set priority levels and assign owners in seconds so your team tackles urgent work first.",
  },
  {
    step: "03",
    title: "Resolve and keep everyone updated",
    description:
      "Close tickets faster while keeping teammates and customers informed at every milestone.",
  },
];

export default function Features() {
  return (
    <>
      <section id="features" className="scroll-mt-16 py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
              Features
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Everything your helpdesk needs
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Built to keep support teams fast, organized, and aligned from the
              first ticket to final resolution.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
              />
            ))}
          </div>
        </Container>
      </section>

      <section
        id="how-it-works"
        className="scroll-mt-16 border-y border-slate-200/80 bg-slate-50/70 py-16 sm:py-20"
      >
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
              How it works
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              From inbox chaos to clear resolution
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 text-xs font-bold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="relative overflow-hidden rounded-3xl bg-brand-700 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/5"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-white/5"
            />

            <div className="relative z-10 mx-auto max-w-xl">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to delight your customers?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-blue-100/90 sm:text-base">
                Create your DeskFlow workspace in seconds and bring every ticket
                into one clear inbox.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Button
                  as={Link}
                  to="/register"
                  className="bg-white text-brand-700 hover:bg-blue-50 sm:min-w-44"
                >
                  Create Free Account
                </Button>
                <Button
                  as={Link}
                  to="/login"
                  variant="ghost"
                  className="border border-white/25 text-white hover:bg-white/10"
                >
                  Sign In
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
