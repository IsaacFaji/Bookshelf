
import { useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import {
  getReadingList,
  removeFromReadingList
} from "./api";
import BookCard from "./BookCard";

export default function ReadingList() {
  const {
    user,
    loading: authLoading,
    authError
  } = useAuth();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading || !user) {
      return;
    }

    let cancelled = false;

    async function loadBooks() {
      setLoading(true);
      setError("");
      setBooks([]);

      try {
        const data = await getReadingList();

        if (!cancelled) {
          setBooks(data.books);
        }

      } catch (error) {
        if (!cancelled) {
          if (error.status === 401) {
            window.location.href = "/login";
          } else {
            setError(error.message);
          }
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBooks();

    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  async function handleRemove(id) {
    await removeFromReadingList(id);

    setBooks((previousBooks) =>
      previousBooks.filter((book) => book._id !== id)
    );
  }

  if (authLoading) {
    return (
      <main className="reading-list-page">
        <p>Checking your login session...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="reading-list-page">

        <h1>My Reading List</h1>

        <p>
          {authError
            ? "Unable to verify your login session."
            : "Please log in to access your personal reading list."}
        </p>

        <a
          className="reading-list-link"
          href="/login"
        >
          Log In
        </a>

      </main>
    );
  }

  return (
    <main className="reading-list-page">

      <p className="eyebrow">
        YOUR PERSONAL COLLECTION
      </p>

      <h1>My Reading List</h1>

      <p className="reading-list-description">
        Keep track of the books you want to read.
      </p>

      {loading ? (
        <p>Loading your reading list...</p>

      ) : error ? (
        <p className="book-action-error" role="alert">
          {error}
        </p>

      ) : books.length === 0 ? (
        <div className="reading-list-empty">

          <h2>Your reading list is empty</h2>

          <p>
            Discover books and add your favorites
            to your personal collection.
          </p>

          <a className="reading-list-link" href="/">
            Discover Books
          </a>

        </div>

      ) : (
        <>
          <p className="reading-list-count">
            {books.length} saved{" "}
            {books.length === 1 ? "book" : "books"}
          </p>

          <div className="reading-list-grid">
            {books.map((book) => (
              <BookCard
                key={book._id}
                book={book}
                onRemove={handleRemove}
              />
            ))}
          </div>
        </>
      )}

    </main>
  );
}
