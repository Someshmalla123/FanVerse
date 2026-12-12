import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

const sampleTickets = [
  {
    id: "DF-104",
    subject: "SSO login redirect loop on workspace invite",
    requester: "Ananya Verma",
    priority: "High",
    priorityClass: "bg-red-50 text-red-700 border-red-200",
    status: "In Progress",
    statusClass: "bg-brand-50 text-brand-700 border-brand-100",
  },
  {
    id: "DF-103",
    subject: "Update billing invoice recipient for Q4",
    requester: "Rohan Sharma",
    priority: "Medium",
    priorityClass: "bg-amber-50 text-amber-700 border-amber-200",
    status: "Open",
    statusClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
  {
    id: "DF-102",
    subject: "Enable weekly team announcement digest",
    requester: "Maya Lin",
    priority: "Low",
    priorityClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    status: "Resolved",
    statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
];

const highlights = [
  "Unified ticket inbox",
  "Smart priorities and assignment",
  "Team announcements and updates",
];

function CheckBadge() {
  return (
    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand-100 text-brand-700">
      <svg
        className="h-2.5 w-2.5"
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
    </span>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-brand-50/70 via-white to-white pt-14 pb-16 sm:pt-20 sm:pb-20">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700">
            DeskFlow Helpdesk Platform
          </span>

          <h1 className="mt-5 text-4xl leading-tight font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Manage tickets,{" "}
            <span className="text-brand-700">delight customers.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Track, assign and resolve every request in one place. Give your team
            the clarity they need to respond faster and stay aligned.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button as={Link} to="/register" className="sm:min-w-44">
              Get Started Free
            </Button>
            <Button
              as={Link}
              to="/login"
              variant="outline"
              className="sm:min-w-36"
            >
              Sign In
            </Button>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
            {highlights.map((item) => (
              <span key={item} className="inline-flex items-center gap-2">
                <CheckBadge />
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>

        {/* DeskFlow Inbox UI Preview */}
        <div className="mx-auto mt-12 max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/60">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            </div>
            <span className="text-xs font-medium text-slate-500">
              DeskFlow &middot; Unified Ticket Inbox
            </span>
            <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
              Live Queue
            </span>
          </div>

          <div className="grid md:grid-cols-12">
            {/* Mini royal-blue sidebar echoing AuthCard */}
            <div className="hidden flex-col justify-between bg-brand-700 p-5 text-white md:col-span-3 md:flex">
              <div className="space-y-1.5 text-xs">
                <div className="rounded-lg bg-white/15 px-3 py-2 font-semibold">
                  All Tickets
                </div>
                <div className="rounded-lg px-3 py-2 text-blue-100">
                  Assigned to me
                </div>
                <div className="rounded-lg px-3 py-2 text-blue-100">
                  High Priority
                </div>
                <div className="rounded-lg px-3 py-2 text-blue-100">
                  Announcements
                </div>
              </div>
              <div className="rounded-lg bg-white/10 p-3 text-xs">
                <p className="text-blue-100">Avg. first response</p>
                <p className="mt-1 text-lg font-bold text-white">12 mins</p>
              </div>
            </div>

            {/* Ticket table */}
            <div className="divide-y divide-slate-100 md:col-span-9">
              <div className="grid grid-cols-12 gap-2 bg-slate-50/70 px-5 py-2.5 text-[11px] font-semibold text-slate-500 uppercase">
                <span className="col-span-2">ID</span>
                <span className="col-span-5">Subject</span>
                <span className="col-span-2">Priority</span>
                <span className="col-span-3 text-right">Status</span>
              </div>
              {sampleTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="grid grid-cols-12 items-center gap-2 px-5 py-3.5 text-xs"
                >
                  <span className="col-span-2 font-semibold text-slate-500">
                    {ticket.id}
                  </span>
                  <div className="col-span-5 pr-2">
                    <p className="truncate font-semibold text-slate-900">
                      {ticket.subject}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {ticket.requester}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${ticket.priorityClass}`}
                    >
                      {ticket.priority}
                    </span>
                  </div>
                  <div className="col-span-3 text-right">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${ticket.statusClass}`}
                    >
                      {ticket.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
