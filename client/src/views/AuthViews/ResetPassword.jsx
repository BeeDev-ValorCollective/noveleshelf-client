import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import AuthCard from "../../components/AuthComponents/AuthCard";
import InputField from "../../components/AuthComponents/InputField";
import PrimaryButton from "../../components/AuthComponents/PrimaryButton";
import NewPassword from "./NewPassword";
import { DB_API, ENDPOINTS } from "../../utils/api";

import "../../components/AuthComponents/auth.css";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // The reset email links here as /reset-password?token=... (built in the
  // server's send_password_reset_email), so with a token show the
  // new-password form instead of the email form.
  const token = searchParams.get("token");
  if (token) {
    return <NewPassword token={token} />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${DB_API}${ENDPOINTS.forgotPassword}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        // Server returns the same message whether or not the account exists.
        setMessage(
          data.message ||
            "If an account exists with that email you will receive a password reset link shortly."
        );
      } else {
        setError(data.error || "Could not send the reset link. Please try again.");
      }
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthCard>

      <button className="close-btn" type="button" onClick={() => navigate("/")}>×</button>

      <h1>Reset Password</h1>
      <p className="subtitle">
        Enter your email address and we’ll send you a reset link
      </p>

      {error && <p className="auth-message error">{error}</p>}
      {message && <p className="auth-message success">{message}</p>}

      <form onSubmit={handleSubmit}>
        <InputField
          label="Email address"
          type="email"
          name="email"
          placeholder="reader@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <PrimaryButton type="submit" isLoading={isLoading} disabled={isLoading}>
          Send Reset Link
        </PrimaryButton>
      </form>

      <p className="signup">
        <span onClick={() => navigate("/login")}>
          Back to Sign In
        </span>
      </p>

    </AuthCard>
  );
}
