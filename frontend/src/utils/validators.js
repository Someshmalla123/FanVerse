const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,30}$/;

export function validateLoginForm({ email, password }) {
  if (!email?.trim() || !password) {
    return "Email and password are required";
  }
  return null;
}

export function validateRegisterForm({
  full_name,
  username,
  email,
  password,
  agreeTerms,
}) {
  if (!full_name?.trim() || full_name.trim().length < 2) {
    return "Full name must be at least 2 characters";
  }
  if (!username?.trim() || !USERNAME_REGEX.test(username.trim())) {
    return "Username must be 3-30 characters (letters, numbers, underscores)";
  }
  if (!EMAIL_REGEX.test(email?.trim() || "")) {
    return "Please enter a valid email address";
  }
  if (!password || password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (!agreeTerms) {
    return "You must agree to the Terms and Privacy Policy";
  }
  return null;
}
