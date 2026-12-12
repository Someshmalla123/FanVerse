import { Link } from "react-router-dom";
import Container from "./Container.jsx";
import { FanverseLogo } from "../ui/Icons.jsx";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#07060d] py-10 mt-16">
      <Container className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
        <div className="flex items-center gap-3">
          <FanverseLogo size="sm" />
          <span>— The Ultimate Fan Universe</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/terms" className="hover:text-zinc-300 transition">
            Terms & Privacy
          </Link>
          <span>© {new Date().getFullYear()} Fanverse</span>
        </div>
      </Container>
    </footer>
  );
}
