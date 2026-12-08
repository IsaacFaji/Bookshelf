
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

const router = express.Router();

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

    console.log("Account registered:", user._id.toString());

    let emailSent = true;

    try {
      await sendVerificationEmail(user.email, token);
    } catch (error) {
      emailSent = false;
      console.error("Verification delivery failed:", error.name);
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

    console.error("Registration error:", error.name);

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

    console.log("Email verified:", user._id.toString());

    return res.status(200).json({
      message: "Email verified successfully. You may now log in."
    });

  } catch (error) {
    console.error("Verification error:", error.name);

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

    console.log("Verification email resent:", user._id.toString());

    return res.status(200).json({
      message: "A new verification email has been sent."
    });

  } catch (error) {
    console.error("Verification resend error:", error.name);

    return res.status(500).json({
      message: "Unable to resend verification email. Please try again."
    });
  }
});

// Login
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

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!passwordMatches) {
      console.warn("Login rejected: incorrect credentials.");

      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    if (!user.isVerified) {
      console.warn("Login rejected: unverified account.");

      return res.status(403).json({
        message: "Please verify your email before logging in."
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

    console.log("Login successful:", user._id.toString());

    return res.status(200).json({
      message: "Login successful.",
      user: {
        id: user._id,
        email: user.email,
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    console.error("Login error:", error.name);

    return res.status(500).json({
      message: "An unexpected error occurred."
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
    console.error("User lookup failed:", error.name);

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

  console.log("Logout requested.");

  return res.status(200).json({
    message: "Logout successful."
  });
});

module.exports = router;
