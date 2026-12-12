import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard.jsx";
import Input from "../components/ui/input.jsx";
import PasswordInput from "../components/ui/PasswordInput.jsx";
import Button from "../components/ui/Button.jsx";
import Alert from "../components/ui/Alert.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { validateRegisterForm } from "../utils/validators.js";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const cleanUsername = username.trim().replace(/^@/, "");
    const validationError = validateRegisterForm({
      full_name: fullName,
      username: cleanUsername,
      email,
      password,
      agreeTerms,
    });
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await register({
        full_name: fullName.trim(),
        username: cleanUsername,
        email: email.trim(),
        password,
      });
      setSuccess("Account created! Redirecting to login...");
      setTimeout(() => navigate("/login"), 900);
    } catch (err) {
      setError(err.message || "Unable to create account");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      mode="register"
      title="Create your account"
      subtitle="Join Fanverse free and start building your universe."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Alert type="error" message={error} />
        <Alert type="success" message={success} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            id="reg-fullname"
            label="Full name"
            type="text"
            placeholder="Aria Vale"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoComplete="name"
          />
          <Input
            id="reg-username"
            label="Username"
            type="text"
            placeholder="@ariavale"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
        </div>

        <Input
          id="reg-email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />

        <PasswordInput
          id="reg-password"
          label="Password"
          placeholder="Create a password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
        />

        <label className="inline-flex items-center gap-2 text-xs text-zinc-400 cursor-pointer">
          <input
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className="rounded border-[#261f3f] bg-[#131022] text-purple-600 focus:ring-purple-500"
          />
          <span>
            I agree to the{" "}
            <Link to="/terms" className="text-purple-400 hover:text-purple-300">
              Terms and Privacy Policy
            </Link>
          </span>
        </label>

        <Button
          type="submit"
          variant="primary"
          className="w-full py-2.5 text-sm"
          disabled={submitting}
        >
          {submitting ? "Creating account..." : "Create account"}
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
          Already a fan?{" "}
          <Link
            to="/login"
            className="text-purple-400 hover:text-purple-300 font-medium"
          >
            Log in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
