const SEARCH_URL = "/openlibrary/search.json";

export const PAGE_SIZE = 20;

const BOOK_FIELDS = [
  "key",
  "title",
  "author_name",
  "first_publish_year",
  "cover_i",
  "ratings_average",
  "ratings_count",
  "subject",
  "language"
].join(",");

export async function searchBooks(
  query,
  page = 1,
  options = {}
) {
  if (!query.trim()) {
    return { books: [], total: 0 };
  }

  const {
    type = "all",
    sort = "relevance",
    genre = "",
    language = "",
    fromYear = "",
    toYear = ""
  } = options;

  const params = new URLSearchParams({
    fields: BOOK_FIELDS,
    limit: String(PAGE_SIZE),
    page: String(page)
  });

  const searchFields = {
    all: "q",
    title: "title",
    author: "author",
    isbn: "isbn"
  };

  params.set(
    searchFields[type] || "q",
    query.trim()
  );

  const filters = [];

  if (genre) {
    filters.push(`subject:"${genre}"`);
  }

  if (language) {
    filters.push(`language:${language}`);
  }

  if (fromYear || toYear) {
    const start = fromYear || "*";
    const end = toYear || "*";

    filters.push(
      `first_publish_year:[${start} TO ${end}]`
    );
  }

  if (filters.length > 0) {
    const existingQuery = params.get("q");

    params.set(
      "q",
      [
        existingQuery ? `(${existingQuery})` : "",
        ...filters
      ].filter(Boolean).join(" AND ")
    );
  }

  const sortOptions = {
  rating: "rating",
  readinglog: "readinglog",
  new: "new",
  old: "old"
};

if (sortOptions[sort]) {
  params.set("sort", sortOptions[sort]);
}

  const response = await fetch(
    `${SEARCH_URL}?${params}`,
    { signal: AbortSignal.timeout(15000) }
  );

  if (!response.ok) {
  console.error(
    "Open Library API error:",
    response.status
  );

  throw new Error(
    `Unable to retrieve books (HTTP ${response.status}). Please try again.`
  );
}

  const data = await response.json();

  const books = (data.docs || []).map((book) => ({
    id: book.key,
    title: book.title || "Unknown Title",
    author: book.author_name?.join(", ")
      || "Unknown Author",
    year: book.first_publish_year || null,
    coverId: book.cover_i || null,
    rating: book.ratings_average ?? null,
    ratingCount: book.ratings_count || 0,
    subjects: book.subject || [],
    languages: book.language || []
  }));

  return {
    books,
    total: data.numFound ?? data.num_found ?? 0
  };
}

export function getCoverUrl(coverId) {
  if (!coverId) {
    return null;
  }

  return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg?default=false`;
}


const FEATURED_CACHE_KEY = "bookshelf_featured_v3";
const FEATURED_CACHE_DURATION = 30 * 60 * 1000;

// Randomize the order of an array
function shuffleBooks(books) {
  const shuffled = [...books];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] =
      [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

export async function getFeaturedBooks() {
  // Check for cached featured books
  try {
    const cached = JSON.parse(
      localStorage.getItem(FEATURED_CACHE_KEY)
    );

    if (
      cached &&
      Array.isArray(cached.books) &&
      cached.books.length === 8 &&
      Date.now() - cached.timestamp < FEATURED_CACHE_DURATION
    ) {
      return cached.books;
    }
  } catch {
    // Continue without cached data
  }

  // Retrieve a larger candidate pool
  const params = new URLSearchParams({
    q: "*:*",
    sort: "rating",
    limit: "200",
    fields: "key,title,author_name,first_publish_year,cover_i,ratings_average,ratings_count"
  });

  const response = await fetch(
    `${SEARCH_URL}?${params}`,
    { signal: AbortSignal.timeout(30000) }
  );

  if (!response.ok) {
    throw new Error("Unable to load featured books.");
  }

  const data = await response.json();

  // Filter books using rating requirements
  const qualifyingBooks = (data.docs || []).filter(
    (book) =>
      book.key &&
      book.ratings_average >= 4 &&
      book.ratings_count >= 100
  );

  // Remove duplicate book IDs
  const uniqueBooks = [
    ...new Map(
      qualifyingBooks.map((book) => [book.key, book])
    ).values()
  ];

  // Randomly select eight qualifying books
  const books = shuffleBooks(uniqueBooks)
    .slice(0, 8)
    .map((book) => ({
      id: book.key,
      title: book.title || "Unknown Title",
      author: book.author_name?.join(", ") || "Unknown Author",
      year: book.first_publish_year || null,
      coverId: book.cover_i || null,
      rating: book.ratings_average ?? null,
      ratingCount: book.ratings_count || 0,
      subjects: book.subject || [],
      languages: book.language || []
    }));

  // Cache the selected books
  try {
    localStorage.setItem(
      FEATURED_CACHE_KEY,
      JSON.stringify({
        timestamp: Date.now(),
        books
      })
    );
  } catch {
    // Continue without caching
  }

  return books;
}

