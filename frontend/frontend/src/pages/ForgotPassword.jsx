import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { MailIcon } from "../components/ui/Icons";
import { validateForgotPassword } from "../utils/validators";

function KeyIcon() {
  return (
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
      <path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4" />
      <path d="m21 2-9.6 9.6" />
      <circle cx="7.5" cy="15.5" r="5.5" />
    </svg>
  );
}

function ArrowLeftIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12 19-7-7 7-7" />
      <path d="M19 12H5" />
    </svg>
  );
}

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setStatusMessage("");
    const nextErrors = validateForgotPassword({ email });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    console.log("Valid DeskFlow password reset request:", { email });
    setStatusMessage(
      "If an account exists for that email, a reset link has been sent."
    );
  }

  return (
    <AuthCard
      headerIcon={<KeyIcon />}
      title="Forgot password?"
      subtitle="No worries! Enter the email linked to your account and we'll send you a link to reset your password."
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-medium text-brand-600 hover:text-brand-700"
        >
          <ArrowLeftIcon />
          <span>Back to sign in</span>
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert type="success">{statusMessage}</Alert>

        <Input
          id="email"
          name="email"
          type="email"
          label="Email address"
          placeholder="you@company.com"
          autoComplete="email"
          leftIcon={<MailIcon />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />

        <Button type="submit" className="mt-1 w-full">
          Send Reset Link
        </Button>
      </form>
    </AuthCard>
  );
}
