import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { MailIcon, UserIcon } from "../components/ui/Icons";
import { validateRegister } from "../utils/validators";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState("");

  function handleChange(e) {
    const { name, type, value, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setStatusMessage("");
    const nextErrors = validateRegister(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    console.log("Valid DeskFlow register:", form);
    setStatusMessage("Form validated (backend sign-up not yet connected).");
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Start managing your helpdesk with DeskFlow"
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand-600 hover:text-brand-700"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert type="success">{statusMessage}</Alert>

        <Input
          id="name"
          name="name"
          label="Full name"
          placeholder="Your full name"
          autoComplete="name"
          leftIcon={<UserIcon />}
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />

        <Input
          id="email"
          name="email"
          type="email"
          label="Email address"
          placeholder="you@company.com"
          autoComplete="email"
          leftIcon={<MailIcon />}
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <PasswordInput
          id="password"
          name="password"
          label="Password"
          placeholder="Create a password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />

        <div className="flex flex-col gap-1">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              name="agreeTerms"
              checked={form.agreeTerms}
              onChange={handleChange}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <span>
              I agree to the{" "}
              <Link
                to="/terms"
                className="font-semibold text-brand-600 hover:text-brand-700"
              >
                Terms of Service
              </Link>
            </span>
          </label>
          {errors.agreeTerms && (
            <p className="text-xs text-red-600">{errors.agreeTerms}</p>
          )}
        </div>

        <Button type="submit" className="mt-1 w-full">
          Create Account
        </Button>
      </form>
    </AuthCard>
  );
}
