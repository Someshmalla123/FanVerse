import Layout from "../components/layout/Layout.jsx";
import Container from "../components/layout/Container.jsx";

export default function Terms() {
  return (
    <Layout>
      <Container className="py-16 max-w-3xl space-y-6">
        <h1 className="text-3xl font-bold text-white">
          Terms and Privacy Policy
        </h1>
        <p className="text-sm text-zinc-400 leading-relaxed">
          Fanverse is a dedicated fan community platform. By creating an account,
          you agree to treat fellow fans respectfully, avoid posting unflagged
          spoilers or spam, and follow community guidelines moderated by group
          owners and platform administrators.
        </p>
      </Container>
    </Layout>
  );
}
