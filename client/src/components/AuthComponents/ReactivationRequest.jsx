import { useState } from "react";
import { DB_API, ENDPOINTS } from "../../utils/api";
import PrimaryButton from "./PrimaryButton";

// Shown on Login when the server says the account was deactivated for not
// verifying (code: "unverified_deactivated"). Sends a request to every admin
// (auth/request-reactivation/); an admin then reactivates the account and a
// new verification email goes out.
export default function ReactivationRequest({ email: initialEmail = "" }) {
  const [email, setEmail] = useState(initialEmail);
  const [note, setNote] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${DB_API}${ENDPOINTS.requestReactivation}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), note: note.trim() }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setMessage(data.message || "Thanks. An admin will review your request.");
      } else {
        setError(data.error || "Could not send your request. Please try again.");
      }
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (message) {
    return <p className="auth-message success">{message}</p>;
  }

  return (
    <form className="reactivation-form" onSubmit={handleSubmit}>
      <label htmlFor="reactivation-email">Email address</label>
      <input
        id="reactivation-email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <label htmlFor="reactivation-note">Anything you'd like the admin to know? (optional)</label>
      <textarea
        id="reactivation-note"
        rows={3}
        maxLength={500}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />

      {error && <p className="auth-message error">{error}</p>}

      <PrimaryButton type="submit" isLoading={isLoading} disabled={isLoading}>
        Request Reactivation
      </PrimaryButton>
    </form>
  );
}
