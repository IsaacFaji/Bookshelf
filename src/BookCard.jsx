import { useState } from "react";
import { getCoverUrl } from "./booksApi";
import { useAuth } from "./AuthContext";
import { addToReadingList } from "./api";

export default function BookCard({
  book,
  onRemove = null
}) {
  const { user, loading } = useAuth();

  const coverUrl = getCoverUrl(book.coverId);

  const [coverFailed, setCoverFailed] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [hasError, setHasError] = useState(false);

  async function handleSave() {
    if (!user) {
      window.location.href = "/login";
      return;
    }

    setBusy(true);
    setMessage("");
    setHasError(false);

    try {
      await addToReadingList(book);

      setSaved(true);
      setMessage("Added to your reading list.");

    } catch (error) {
      if (error.status === 409) {
        setSaved(true);
        setMessage("Already in your reading list.");

      } else if (error.status === 401) {
        window.location.href = "/login";

      } else {
        setHasError(true);
        setMessage(error.message);
      }

    } finally {
      setBusy(false);
    }
  }

  async function handleRemove() {
    setBusy(true);
    setMessage("");
    setHasError(false);

    try {
      await onRemove(book._id);

    } catch (error) {
      if (error.status === 401) {
        window.location.href = "/login";
      } else {
        setHasError(true);
        setMessage(error.message);
      }

    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="catalog-book-card">

      <div className="catalog-book-cover">
        {coverUrl && !coverFailed ? (
          <img
            src={coverUrl}
            alt={`Cover of ${book.title}`}
            loading="lazy"
            onError={() => setCoverFailed(true)}
          />
        ) : (
          <span>No Cover Available</span>
        )}
      </div>

      <h3>{book.title}</h3>

      <p>{book.author}</p>

      <p>{book.year || "Unknown Year"}</p>

      <p className="catalog-book-rating">
        {book.rating != null && book.ratingCount > 0
          ? `★ ${book.rating.toFixed(1)} (${book.ratingCount} ratings)`
          : "Not yet rated"}
      </p>

      <div className="catalog-book-actions">

        {onRemove ? (
          <button
            className="remove-book-button"
            type="button"
            onClick={handleRemove}
            disabled={busy}
          >
            {busy ? "Removing..." : "Remove Book"}
          </button>
        ) : (
          <button
            className="save-book-button"
            type="button"
            onClick={handleSave}
            disabled={loading || busy || saved}
          >
            {loading
              ? "Loading..."
              : busy
              ? "Saving..."
              : saved
              ? "Saved ✓"
              : user
              ? "Add to Reading List"
              : "Log in to Save"}
          </button>
        )}

        {message && (
          <p
            className={
              hasError
                ? "book-action-error"
                : "book-action-message"
            }
            role="status"
          >
            {message}
          </p>
        )}

      </div>

    </article>
  );
}
