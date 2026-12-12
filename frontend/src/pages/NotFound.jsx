import { Link } from "react-router-dom";
import Layout from "../components/layout/Layout.jsx";
import Container from "../components/layout/Container.jsx";
import Button from "../components/ui/Button.jsx";

export default function NotFound() {
  return (
    <Layout>
      <Container className="py-24 text-center space-y-5">
        <h1 className="text-5xl font-extrabold text-purple-400">404</h1>
        <p className="text-zinc-400 text-sm">
          That corner of the Fanverse does not exist.
        </p>
        <Link to="/" className="inline-block">
          <Button variant="primary" className="px-6 py-2.5 text-sm">
            Back to Home
          </Button>
        </Link>
      </Container>
    </Layout>
  );
}
