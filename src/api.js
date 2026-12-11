async function apiRequest(endpoint, options = {}) {
  let response;

  try {
    response = await fetch(`/api${endpoint}`, {
      ...options,
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        ...options.headers
      }
    });
  } catch {
    throw new Error(
      "Unable to connect to BookShelf. Please try again later."
    );
  }

  if ([502, 503, 504].includes(response.status)) {
    throw new Error(
      "BookShelf is temporarily unavailable. Please try again later."
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      "The server returned an unexpected response. Please try again later."
    );
  }

  if (!response.ok) {
    const error = new Error(
      data.message || "An unexpected error occurred."
    );

    error.status = response.status;
    throw error;
  }

  return data;
}

export function register(email, password) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export function login(email, password) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export function getCurrentUser() {
  return apiRequest("/auth/me");
}

export function logout() {
  return apiRequest("/auth/logout", {
    method: "POST"
  });
}


export function getReadingList() {
  return apiRequest("/reading-list");
}

export function addToReadingList(book) {
  return apiRequest("/reading-list", {
    method: "POST",
    body: JSON.stringify({
      bookId: book.id,
      title: book.title,
      author: book.author,
      year: book.year ?? null,
      coverId: book.coverId ?? null,
      rating: book.rating ?? null,
      ratingCount: book.ratingCount ?? 0
    })
  });
}

export function removeFromReadingList(id) {
  return apiRequest(
    `/reading-list/${encodeURIComponent(id)}`,
    {
      method: "DELETE"
    }
  );
}


export function verifyEmail(token) {
  return apiRequest("/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ token })
  });
}

export function resendVerification(email, password) {
  return apiRequest("/auth/resend-verification", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export function verifyLogin(challengeId, code) {
  return apiRequest("/auth/verify-login", {
    method: "POST",
    body: JSON.stringify({
      challengeId,
      code
    })
  });
}
