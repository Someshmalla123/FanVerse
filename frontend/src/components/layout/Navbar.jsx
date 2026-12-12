import { Link } from "react-router-dom";
import Container from "./Container.jsx";
import Button from "../ui/Button.jsx";
import { FanverseLogo } from "../ui/Icons.jsx";
import { useAuth } from "../../hooks/useAuth.js";

const NAV_LINKS = [
  { label: "Discover", href: "#trending" },
  { label: "Fandoms", href: "#trending" },
  { label: "Events", href: "#features" },
  { label: "Polls", href: "#features" },
  { label: "Community", href: "#features" },
];

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-[#08070f]/80 backdrop-blur-md">
      <Container className="h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0">
          <FanverseLogo />
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm text-zinc-400">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="hover:text-white transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link to="/dashboard">
                <Button variant="primary" className="px-4 py-1.5 text-xs">
                  Dashboard
                </Button>
              </Link>
              <Button
                variant="secondary"
                className="px-4 py-1.5 text-xs"
                onClick={logout}
              >
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="secondary" className="px-4 py-1.5 text-xs">
                  Log in
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" className="px-4 py-1.5 text-xs">
                  Join Fanverse
                </Button>
              </Link>
            </>
          )}
        </div>
      </Container>
    </header>
  );
}
