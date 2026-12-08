
async function sendVerificationEmail(email, token) {
  if (!process.env.RELAY_URL || !process.env.RELAY_SECRET) {
    throw new Error("Email relay is not configured.");
  }

  const response = await fetch(
    process.env.RELAY_URL + "/send-verification",
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        "X-Relay-Secret": process.env.RELAY_SECRET
      },

      body: JSON.stringify({
        email,
        token
      }),

      signal: AbortSignal.timeout(30000)
    }
  );

  if (!response.ok) {
    throw new Error(
      `Email relay returned HTTP ${response.status}`
    );
  }

  console.log("Verification email delivery successful.");
}

module.exports = sendVerificationEmail;
