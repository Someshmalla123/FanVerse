import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard.jsx";
import Input from "../components/ui/input.jsx";
import Button from "../components/ui/Button.jsx";
import Alert from "../components/ui/Alert.jsx";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
  }

  return (
    <AuthCard
      mode="login"
      title="Reset your password"
      subtitle="Enter your email and we will send reset instructions."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {sent && (
          <Alert
            type="success"
            message="If an account matches that email, reset instructions have been sent."
          />
        )}
        <Input
          id="forgot-email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button type="submit" variant="primary" className="w-full py-2.5 text-sm">
          Send reset link
        </Button>
        <p className="text-center text-xs text-zinc-400">
          Remembered your password?{" "}
          <Link to="/login" className="text-purple-400 hover:text-purple-300">
            Back to login
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
