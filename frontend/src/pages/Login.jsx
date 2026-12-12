import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard.jsx";
import Input from "../components/ui/input.jsx";
import PasswordInput from "../components/ui/PasswordInput.jsx";
import Button from "../components/ui/Button.jsx";
import Alert from "../components/ui/Alert.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { validateLoginForm } from "../utils/validators.js";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const validationError = validateLoginForm({ email, password });
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password, rememberMe });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Unable to log in");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      mode="login"
      title="Welcome back"
      subtitle="Log in to pick up where your fandoms left off."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Alert type="error" message={error} />

        <Input
          id="login-email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />

        <PasswordInput
          id="login-password"
          label="Password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />

        <div className="flex items-center justify-between text-xs">
          <label className="inline-flex items-center gap-2 text-zinc-400 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-[#261f3f] bg-[#131022] text-purple-600 focus:ring-purple-500"
            />
            Remember me
          </label>
          <Link
            to="/forgot-password"
            className="text-purple-400 hover:text-purple-300"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full py-2.5 text-sm"
          disabled={submitting}
        >
          {submitting ? "Logging in..." : "Log in"}
        </Button>

        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#261f3f]" />
          </div>
          <div className="relative flex justify-center text-[11px]">
            <span className="bg-[#08070f] px-3 text-zinc-500">
              or continue with
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {["Google", "Discord", "Apple"].map((provider) => (
            <Button
              key={provider}
              type="button"
              variant="secondary"
              className="py-2 text-xs rounded-xl"
              onClick={() =>
                setError(`${provider} OAuth is not configured in local dev yet.`)
              }
            >
              {provider}
            </Button>
          ))}
        </div>

        <p className="text-center text-xs text-zinc-400 pt-2">
          New here?{" "}
          <Link
            to="/register"
            className="text-purple-400 hover:text-purple-300 font-medium"
          >
            Create account
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
