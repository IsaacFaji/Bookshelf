
require("dotenv").config();

const express = require("express");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

const app = express();

const PORT = Number(process.env.RELAY_PORT);
const HOST = process.env.RELAY_HOST;
const SECRET = process.env.RELAY_SECRET;

if (!SECRET || SECRET.length !== 64) {
  throw new Error("Invalid relay secret configuration.");
}

app.disable("x-powered-by");
app.use(express.json({ limit: "5kb" }));

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: true,

  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  },

  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000
});

// Authenticate requests from the backend
function authenticateRelay(req, res, next) {
  const supplied = req.get("X-Relay-Secret") || "";

  const suppliedBuffer = Buffer.from(supplied);
  const expectedBuffer = Buffer.from(SECRET);

  if (
    suppliedBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(
      suppliedBuffer,
      expectedBuffer
    )
  ) {
    console.warn("Unauthorized email relay request.");

    return res.status(401).json({
      message: "Unauthorized."
    });
  }

  next();
}

// Protected health endpoint
app.get("/health", authenticateRelay, (req, res) => {
  res.json({
    status: "ok",
    service: "BookShelf Email Relay"
  });
});

// Send verification email
app.post(
  "/send-verification",
  authenticateRelay,
  async (req, res) => {

    const { email, token } = req.body || {};

    if (
      typeof email !== "string" ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/.test(token)
    ) {
      return res.status(400).json({
        message: "Invalid verification request."
      });
    }

    const verificationUrl =
      "http://192.168.91.10:5173/verify-email?token=" +
      encodeURIComponent(token);

    try {
      await transporter.sendMail({
        from: `"BookShelf" <${process.env.SMTP_USER}>`,
        to: email,
        subject: "Verify your BookShelf account",

        text:
          "Welcome to BookShelf!\n\n" +
          "Please verify your email address using " +
          "the following link:\n\n" +
          verificationUrl +
          "\n\nThis link expires in one hour.\n\n" +
          "If you did not create this account, " +
          "you can ignore this email."
      });

      console.log("Verification email sent successfully.");

      return res.status(200).json({
        message: "Verification email sent."
      });

    } catch (error) {
      console.error(
        "Verification email delivery failed:",
        error.code || error.name
      );

      return res.status(502).json({
        message: "Unable to send verification email."
      });
    }
  }
);

app.post(
  "/send-login-code",
  authenticateRelay,
  async (req, res) => {
    const { email, code } = req.body || {};

    if (
      typeof email !== "string" ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof code !== "string" ||
      !/^\d{6}$/.test(code)
    ) {
      return res.status(400).json({
        message: "Invalid login verification request."
      });
    }

    try {
      await transporter.sendMail({
        from: `"BookShelf" <${process.env.SMTP_USER}>`,
        to: email,
        subject: "Your BookShelf login code",
        text:
          "Your BookShelf login verification code is:\n\n" +
          code +
          "\n\nThis code expires in five minutes." +
          "\n\nDo not share this code with anyone." +
          "\n\nIf you did not request this code, " +
          "you can ignore this email."
      });

      console.log("Login verification email sent.");

      return res.status(200).json({
        message: "Login code sent."
      });

    } catch (error) {
      console.error(
        "Login code delivery failed:",
        error.code || error.name
      );

      return res.status(502).json({
        message: "Unable to send login code."
      });
    }
  }
);

app.use((error, req, res, next) => {
  if (error.type === "entity.too.large") {
    return res.status(413).json({
      message: "Request too large."
    });
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Invalid request format."
    });
  }

  console.error("Relay error:", error.name);

  res.status(500).json({
    message: "Internal relay error."
  });
});

app.listen(PORT, HOST, (error) => {
  if (error) {
    console.error("Relay startup failed:", error.code);
    process.exit(1);
  }

  console.log(
    `BookShelf email relay running on ${HOST}:${PORT}`
  );
});
