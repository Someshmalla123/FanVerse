import { Link } from "react-router-dom";
import Container from "./Container";
import { DeskFlowLogo } from "../ui/Icons";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 py-10">
      <Container className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <Link
            to="/"
            className="inline-flex w-fit items-center gap-2 text-base font-bold tracking-tight text-slate-900"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-700 text-white">
              <DeskFlowLogo className="h-4 w-4" />
            </span>
            <span>DeskFlow</span>
          </Link>
          <p className="text-xs text-slate-500">
            Track, assign and resolve every customer request in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
          <a href="/#features" className="hover:text-brand-600">
            Features
          </a>
          <Link to="/login" className="hover:text-brand-600">
            Sign in
          </Link>
          <Link to="/register" className="hover:text-brand-600">
            Create account
          </Link>
          <Link to="/terms" className="hover:text-brand-600">
            Terms of Service
          </Link>
        </div>
      </Container>

      <Container className="mt-6 border-t border-slate-200/80 pt-6">
        <p className="text-xs text-slate-500">
          &copy; {new Date().getFullYear()} DeskFlow. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
