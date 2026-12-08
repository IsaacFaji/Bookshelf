
import { useState } from "react";
import { verifyEmail } from "./api";

export default function VerifyEmail() {
  const [token] = useState(() =>
    new URLSearchParams(window.location.search).get("token")
  );

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleVerification() {
    setLoading(true);
    setError("");

    // Remove the token from the visible browser URL.
    window.history.replaceState(null, "", "/verify-email");

    try {
      const data = await verifyEmail(token);

      setMessage(data.message);
      setVerified(true);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-container">
      <section className="auth-card">

        <p className="eyebrow">ACCOUNT SECURITY</p>

        <h1>Verify Your Email</h1>

        {!verified && token && (
          <>
            <p className="auth-description">
              Confirm your email address to activate
              your BookShelf account.
            </p>

            <button
              className="auth-button"
              onClick={handleVerification}
              disabled={loading}
            >
              {loading ? "Verifying..." : "Verify Email"}
            </button>
          </>
        )}

        {!token && (
          <p className="auth-error">
            No verification token was provided.
          </p>
        )}

        {message && (
          <div className="verification-success" role="status">
            {message}
          </div>
        )}

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <p className="auth-footer">
          {verified ? (
            <a href="/login">Continue to Login</a>
          ) : (
            <a href="/resend-verification">
              Request another verification email
            </a>
          )}
        </p>

      </section>
    </main>
  );
}
