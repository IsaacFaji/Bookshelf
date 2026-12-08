import VerifyEmail from './VerifyEmail'
import ResendVerification from './ResendVerification'
import FeaturedBooks from './FeaturedBooks'
import './App.css'
import Login from './Login'
import Register from './Register'
import SearchResults from './SearchResults'
import { useAuth } from './AuthContext'
import ReadingList from './ReadingList'

function Navbar() {
  const { user, loading, logout, authError } = useAuth()

  async function handleLogout() {
    try {
      await logout()
      window.location.href = '/login'
    } catch (error) {
      alert(error.message)
    }
  }

  return (
    <>
      <header className="navbar">
        <a className="logo" href="/">BookShelf</a>

        <nav>
          <a href="/">Home</a>
          <a href="/reading-list">My Reading List</a>

          {loading ? (
            <span>Loading...</span>
          ) : user ? (
            <>
              <span className="nav-user">{user.email}</span>

              <button
                className="register-link logout-button"
                onClick={handleLogout}
                type="button"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <a href="/login">Login</a>
              <a className="register-link" href="/register">
                Register
              </a>
            </>
          )}
        </nav>
      </header>

      {authError && (
        <p className="auth-error" role="alert">
          {authError}
        </p>
      )}
    </>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <p>BookShelf &copy; 2026. Discover your next favorite story.</p>
    </footer>
  )
}

function Home() {

  return (
    <div className="app">
      <Navbar />

      <main>
        <section className="hero">
          <p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
          <h1>Find Your Next Favorite Book</h1>

          <p className="hero-description">
            Discover new stories, explore timeless classics, and keep track
            of the books you love.
          </p>

          <form
            className="search-form"
            action="/search"
            method="GET"
          >
            <input
              type="search"
              name="q"
              placeholder="Search by book title, author or ISBN..."
              aria-label="Search books"
              required
            />

            <button type="submit">Search</button>
          </form>
        </section>

	<FeaturedBooks />

      </main>

      <Footer />
    </div>
  )
}

function App() {
  const currentPath = window.location.pathname
  if (currentPath === '/verify-email') {
  return (
    <div className="app">
      <Navbar />
      <VerifyEmail />
      <Footer />
    </div>
  )
}

if (currentPath === '/resend-verification') {
  return (
    <div className="app">
      <Navbar />
      <ResendVerification />
      <Footer />
    </div>
  )
}

  if (currentPath === '/login') {
    return <Login />
  }

  if (currentPath === '/register') {
    return <Register />
  }

  if (currentPath === '/search') {
    return (
      <div className="app">
        <Navbar />
        <SearchResults />
        <Footer />
      </div>
    )
  }

  if (currentPath === '/reading-list') {
    return (
      <div className="app">
        <Navbar />
        <ReadingList />
        <Footer />
      </div>
    )
  }

  return <Home />
}

export default App
