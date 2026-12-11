async function sendRelayEmail(endpoint, body) {
  if (!process.env.RELAY_URL || !process.env.RELAY_SECRET) {
    throw new Error("Email relay is not configured.");
  }

  const response = await fetch(
    process.env.RELAY_URL + endpoint,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        "X-Relay-Secret": process.env.RELAY_SECRET
      },

      body: JSON.stringify(body),

      signal: AbortSignal.timeout(30000)
    }
  );

  if (!response.ok) {
    throw new Error(
      `Email relay returned HTTP ${response.status}`
    );
  }
}

async function sendVerificationEmail(email, token) {
  await sendRelayEmail("/send-verification", {
    email,
    token
  });

  console.log("Verification email delivery successful.");
}

async function sendLoginCode(email, code) {
  await sendRelayEmail("/send-login-code", {
    email,
    code
  });
}

module.exports = sendVerificationEmail;
module.exports.sendLoginCode = sendLoginCode;
