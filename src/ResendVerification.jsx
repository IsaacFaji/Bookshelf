import { useState } from "react";
import { resendVerification } from "./api";

export default function ResendVerification() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const data = await resendVerification(email, password);
      setMessage(data.message);
      setPassword("");
    } catch (error) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-container">
      <section className="auth-card">
        <p className="eyebrow">VERIFY YOUR ACCOUNT</p>

        <h1>Resend Verification Email</h1>

        <p className="auth-description">
          Enter your account credentials to request
          a new verification email.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>

            <input
              type="email"
              id="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              maxLength={254}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>

            <input
              type="password"
              id="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <div className="verification-notice" role="status">
              <p>{message}</p>
            </div>
          )}

          <button
            className="auth-button"
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? "Sending Email..."
              : "Resend Verification Email"}
          </button>
        </form>

        <p className="auth-footer">
          <a href="/login">Return to Login</a>
        </p>
      </section>
    </main>
  );
}
