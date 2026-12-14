import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import AuthCard from "../../components/AuthComponents/AuthCard";
import InputField from "../../components/AuthComponents/InputField";
import PrimaryButton from "../../components/AuthComponents/PrimaryButton";
import { DB_API, ENDPOINTS } from "../../utils/api";

import "../../components/AuthComponents/auth.css";

// Used two ways: /new-password/:token (route param), or rendered by
// ResetPassword when the email link opens /reset-password?token=... (prop).
export default function NewPassword({ token: tokenProp }) {
  const { token: tokenParam } = useParams(); // get token from URL
  const token = tokenProp || tokenParam;
  const navigate = useNavigate();

  const [form, setForm] = useState({
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    // Send token + new password to backend
    if (import.meta.env.DEV) {
      console.log({
        token,
        password: form.password,
      });
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${DB_API}${ENDPOINTS.resetPassword}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          new_password: form.password,
          confirm_password: form.confirmPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        // After success
        setSuccess(
          data.message ||
            "Password reset successfully. Please log in with your new password."
        );
        setForm({ password: "", confirmPassword: "" });
      } else {
        // e.g. too short, passwords don't match, invalid or expired link
        setError(data.error || "Could not reset your password. Please try again.");
      }
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <AuthCard>
        <h1>Password Reset</h1>
        <p className="auth-message success">{success}</p>
        <PrimaryButton type="button" onClick={() => navigate("/login")}>
          Go to Sign In
        </PrimaryButton>
      </AuthCard>
    );
  }

  return (
    <AuthCard>

      <h1>Create New Password</h1>
      <p className="subtitle">
        Enter your new password below
      </p>

      {error && <p className="auth-message error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <InputField
          label="New password"
          type="password"
          name="password"
          placeholder="••••••••"
          value={form.password}
          onChange={handleChange}
          autoComplete="new-password"
        />

        <InputField
          label="Confirm password"
          type="password"
          name="confirmPassword"
          placeholder="••••••••"
          value={form.confirmPassword}
          onChange={handleChange}
          autoComplete="new-password"
        />

        <PrimaryButton type="submit" isLoading={isLoading} disabled={isLoading}>
          Reset Password
        </PrimaryButton>
      </form>

      {/expired|invalid/i.test(error) ? (
        <p className="signup">
          <span onClick={() => navigate("/reset-password")}>
            Request a new reset link
          </span>
        </p>
      ) : null}

    </AuthCard>
  );
}
