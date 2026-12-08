
const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function authenticateToken(req, res, next) {
  const cookieHeader = req.headers.cookie || "";

  const tokenCookie = cookieHeader
    .split(";")
    .map(cookie => cookie.trim())
    .find(cookie =>
      cookie.startsWith("bookshelf_token=")
    );

  if (!tokenCookie) {
    return res.status(401).json({
      message: "Authentication required."
    });
  }

  const token = tokenCookie.substring(
    "bookshelf_token=".length
  );

  let decoded;

  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ["HS256"] }
    );
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token."
    });
  }

  try {
    const user = await User.findById(decoded.userId);

    if (!user || !user.isVerified) {
      return res.status(401).json({
        message: "A verified account is required."
      });
    }

    req.userId = user._id.toString();

    next();

  } catch (error) {
    console.error("Authentication lookup failed:", error.name);

    return res.status(500).json({
      message: "Unable to authenticate user."
    });
  }
}

module.exports = authenticateToken;
