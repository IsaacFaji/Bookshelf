import { useState } from 'react'
import { useAuth } from './AuthContext'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [challengeId, setChallengeId] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { login, verifyLogin, loading } = useAuth()

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      if (!challengeId) {
        const data = await login(email, password)

        setChallengeId(data.challengeId)
        setPassword('')
      } else {
        await verifyLogin(challengeId, code)

        window.location.href = '/'
      }
    } catch (error) {
      setError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  function restartLogin() {
    setChallengeId('')
    setCode('')
    setPassword('')
    setError('')
  }

  return (
    <div className="app">
      <header className="navbar">
        <a className="logo" href="/">BookShelf</a>

        <nav>
          <a href="/">Home</a>
          <a href="/reading-list">My Reading List</a>
          <a href="/login">Login</a>
          <a className="register-link" href="/register">
            Register
          </a>
        </nav>
      </header>

      <main className="auth-container">
        <section className="auth-card">

          <p className="eyebrow">
            {challengeId
              ? 'SECURE YOUR ACCOUNT'
              : 'WELCOME BACK'}
          </p>

          <h1>
            {challengeId
              ? 'Verify Your Login'
              : 'Login to BookShelf'}
          </h1>

          <p className="auth-description">
            {challengeId
              ? `Enter the six-digit code sent to ${email}. Your code expires in five minutes.`
              : 'Sign in to access your personal reading list and discover more books.'}
          </p>

          <form onSubmit={handleSubmit}>

            {!challengeId ? (
              <>
                <div className="form-group">
                  <label htmlFor="email">
                    Email Address
                  </label>

                  <input
                    type="email"
                    id="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    autoComplete="email"
                    maxLength={254}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password">
                    Password
                  </label>

                  <input
                    type="password"
                    id="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    autoComplete="current-password"
                    required
                  />
                </div>
              </>
            ) : (
              <div className="form-group">
                <label htmlFor="code">
                  Verification Code
                </label>

                <input
                  type="text"
                  id="code"
                  placeholder="Enter six-digit code"
                  value={code}
                  onChange={(event) =>
                    setCode(
                      event.target.value
                        .replace(/\D/g, '')
                        .slice(0, 6)
                    )
                  }
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                />
              </div>
            )}

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="auth-button"
              type="submit"
              disabled={submitting || loading}
            >
              {submitting
                ? 'Please wait...'
                : challengeId
                  ? 'Verify and Login'
                  : 'Login'}
            </button>
          </form>

          {challengeId ? (
            <p className="auth-footer">
              <button
                type="button"
                onClick={restartLogin}
                disabled={submitting}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#173454',
                  textDecoration: 'underline',
                  cursor: 'pointer'
                }}
              >
                Return to Login / Request New Code
              </button>
            </p>
          ) : (
            <>
              <p className="auth-footer">
                Haven't verified your email?{' '}
                <a href="/resend-verification">
                  Resend verification email
                </a>
              </p>

              <p className="auth-footer">
                Don't have an account?{' '}
                <a href="/register">
                  Register here
                </a>
              </p>
            </>
          )}

        </section>
      </main>

      <footer className="footer">
        <p>
          BookShelf &copy; 2026.
          Discover your next favorite story.
        </p>
      </footer>
    </div>
  )
}

export default Login
