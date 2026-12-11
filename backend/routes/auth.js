
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const authenticateToken = require("../middleware/auth");
const sendVerificationEmail = require("../services/email");

const {
  createVerificationToken,
  hashVerificationToken
} = require("../utils/verification");

const logger = require("../utils/logger");

const router = express.Router();

const LoginChallenge = require("../models/LoginChallenge");

const { sendLoginCode } = require("../services/email");

const {
  createLoginChallenge,
  hashLoginCode
} = require("../utils/loginVerification");

function validEmail(email) {
  return (
    typeof email === "string" &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  );
}

function validPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    Buffer.byteLength(password, "utf8") <= 72
  );
}

// Registration
router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!validEmail(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address."
      });
    }

    if (!validPassword(password)) {
      return res.status(400).json({
        message: "Password must be at least 8 characters and at most 72 UTF-8 bytes."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists."
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const {
      token,
      tokenHash,
      expires
    } = createVerificationToken();

    const user = await User.create({
      email: normalizedEmail,
      passwordHash,
      isVerified: false,
      verificationTokenHash: tokenHash,
      verificationTokenExpires: expires
    });

    logger.info("REGISTER", "Account created. User ID: " + user._id);

    let emailSent = true;

    try {
      await sendVerificationEmail(user.email, token);
    logger.info("EMAIL_DELIVERY", "Verification email submitted successfully.");
    } catch (error) {
      emailSent = false;
      logger.error("EMAIL_DELIVERY", "Verification email delivery failed.");
    }

    return res.status(201).json({
      message: emailSent
        ? "Account created. Please check your email."
        : "Account created, but email delivery failed. Please request another verification email.",
      emailSent,
      user: {
        id: user._id,
        email: user.email,
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists."
      });
    }

    logger.error("REGISTER", "Registration failed: " + error.name);

    return res.status(500).json({
      message: "An unexpected error occurred."
    });
  }
});

// Verify email
router.post("/verify-email", async (req, res) => {
  try {
    const { token } = req.body || {};

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/.test(token)
    ) {
      return res.status(400).json({
        message: "Invalid verification token."
      });
    }

    const tokenHash = hashVerificationToken(token);

    const user = await User.findOneAndUpdate(
      {
        verificationTokenHash: tokenHash,
        verificationTokenExpires: {
          $gt: new Date()
        },
        isVerified: false
      },
      {
        $set: {
          isVerified: true
        },
        $unset: {
          verificationTokenHash: "",
          verificationTokenExpires: ""
        }
      },
      {
        returnDocument: "after"
      }
    );

    if (!user) {
      return res.status(400).json({
        message: "Verification link is invalid, expired or already used."
      });
    }

    logger.info("VERIFY_EMAIL", "Account verified. User ID: " + user._id);

    return res.status(200).json({
      message: "Email verified successfully. You may now log in."
    });

  } catch (error) {
    logger.error("VERIFY_EMAIL", "Verification failed: " + error.name);

    return res.status(500).json({
      message: "Unable to verify email."
    });
  }
});

// Resend verification email
router.post("/resend-verification", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!validEmail(email) || !validPassword(password)) {
      return res.status(400).json({
        message: "Invalid email or password format."
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    }).select("+passwordHash");

    if (
      !user ||
      !(await bcrypt.compare(password, user.passwordHash))
    ) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    if (user.isVerified) {
      return res.status(200).json({
        message: "Your account is already verified."
      });
    }

    const {
      token,
      tokenHash,
      expires
    } = createVerificationToken();

    const updated = await User.updateOne(
      {
        _id: user._id,
        isVerified: false
      },
      {
        $set: {
          verificationTokenHash: tokenHash,
          verificationTokenExpires: expires
        }
      }
    );

    if (updated.matchedCount === 0) {
      return res.status(200).json({
        message: "Your account is already verified."
      });
    }

    await sendVerificationEmail(user.email, token);
    logger.info("EMAIL_DELIVERY", "Verification email submitted successfully.");

    logger.info("RESEND_EMAIL", "Verification email resent. User ID: " + user._id);

    return res.status(200).json({
      message: "A new verification email has been sent."
    });

  } catch (error) {
    logger.error("RESEND_EMAIL", "Email resend failed: " + error.name);

    return res.status(500).json({
      message: "Unable to resend verification email. Please try again."
    });
  }
});

// Login
// Stage 1: Validate credentials and send login code
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!validEmail(email) || !validPassword(password)) {
      return res.status(400).json({
        message: "Invalid email or password format."
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    }).select("+passwordHash");

    if (
      !user ||
      !(await bcrypt.compare(password, user.passwordHash))
    ) {
      logger.warn(
        "LOGIN",
        "Login rejected: incorrect credentials."
      );

      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    if (!user.isVerified) {
      logger.warn(
        "LOGIN",
        "Login rejected: unverified account."
      );

      return res.status(403).json({
        message: "Please verify your email before logging in."
      });
    }

    const challenge = createLoginChallenge();

    await LoginChallenge.findOneAndUpdate(
      { _id: user._id },
      {
        $set: {
          challengeId: challenge.challengeId,
          codeHash: challenge.codeHash,
          expiresAt: challenge.expiresAt,
          attemptsRemaining: 5
        }
      },
      { upsert: true }
    );

    try {
      await sendLoginCode(user.email, challenge.code);
    } catch (error) {
      await LoginChallenge.deleteOne({
        _id: user._id,
        challengeId: challenge.challengeId
      });

      logger.error(
        "2FA",
        "Login code delivery failed."
      );

      return res.status(502).json({
        message: "Unable to send login verification code."
      });
    }

    logger.info(
      "2FA",
      `Login code sent. User ID: ${user._id}`
    );

    return res.status(200).json({
      requires2FA: true,
      challengeId: challenge.challengeId,
      message: "Check your email for your login code."
    });

  } catch (error) {
    logger.error("LOGIN", error.name);

    return res.status(500).json({
      message: "An unexpected server error occurred."
    });
  }
});


// Stage 2: Verify login code and issue JWT
router.post("/verify-login", async (req, res) => {
  try {
    const { challengeId, code } = req.body || {};

    if (
      typeof challengeId !== "string" ||
      !/^[a-f0-9]{64}$/.test(challengeId) ||
      typeof code !== "string" ||
      !/^\d{6}$/.test(code)
    ) {
      return res.status(400).json({
        message: "Invalid verification request."
      });
    }

    const challenge = await LoginChallenge.findOneAndUpdate(
      {
        challengeId,
        expiresAt: { $gt: new Date() },
        attemptsRemaining: { $gt: 0 }
      },
      {
        $inc: { attemptsRemaining: -1 }
      },
      {
        returnDocument: "after"
      }
    );

    if (!challenge) {
      logger.warn(
        "2FA",
        "Expired, invalid or exhausted login challenge."
      );

      return res.status(401).json({
        message: "Code expired or attempts exhausted. Please log in again."
      });
    }

    const suppliedHash = hashLoginCode(challengeId, code);

    if (suppliedHash !== challenge.codeHash) {
      logger.warn(
        "2FA",
        `Incorrect login code. User ID: ${challenge._id}`
      );

      return res.status(401).json({
        message: challenge.attemptsRemaining > 0
          ? `Incorrect code. ${challenge.attemptsRemaining} attempts remaining.`
          : "No attempts remaining. Please log in again."
      });
    }

    // Atomically consume the challenge so it cannot be reused.
    const consumed = await LoginChallenge.findOneAndDelete({
      _id: challenge._id,
      challengeId,
      codeHash: suppliedHash,
      expiresAt: { $gt: new Date() }
    });

    if (!consumed) {
      return res.status(401).json({
        message: "Code expired or already used."
      });
    }

    const user = await User.findById(consumed._id);

    if (!user || !user.isVerified) {
      return res.status(403).json({
        message: "Account unavailable."
      });
    }

    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: process.env.JWT_EXPIRES_IN
      }
    );

    res.cookie("bookshelf_token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 60 * 60 * 1000,
      path: "/"
    });

    logger.info(
      "2FA",
      `Login verification successful. User ID: ${user._id}`
    );

    logger.info(
      "LOGIN",
      `Login successful. User ID: ${user._id}`
    );

    return res.status(200).json({
      message: "Login successful.",
      user: {
        id: user._id,
        email: user.email,
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    logger.error("2FA", error.name);

    return res.status(500).json({
      message: "Unable to verify login."
    });
  }
});


// Current user
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    return res.status(200).json({
      user: {
        id: user._id,
        email: user.email,
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    logger.error("USER_LOOKUP", "User lookup failed: " + error.name);

    return res.status(500).json({
      message: "An unexpected error occurred."
    });
  }
});

// Logout
router.post("/logout", (req, res) => {
  res.clearCookie("bookshelf_token", {
    httpOnly: true,
    secure: false,
    sameSite: "strict",
    path: "/"
  });

  logger.info("LOGOUT", "Logout requested.");

  return res.status(200).json({
    message: "Logout successful."
  });
});

module.exports = router;
