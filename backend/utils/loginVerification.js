const crypto = require("crypto");

function hashLoginCode(challengeId, code) {
  return crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(`login-code:${challengeId}:${code}`)
    .digest("hex");
}

function createLoginChallenge() {
  const challengeId = crypto
    .randomBytes(32)
    .toString("hex");

  const code = crypto
    .randomInt(0, 1000000)
    .toString()
    .padStart(6, "0");

  return {
    challengeId,
    code,
    codeHash: hashLoginCode(challengeId, code),
    expiresAt: new Date(Date.now() + 5 * 60 * 1000)
  };
}

module.exports = {
  createLoginChallenge,
  hashLoginCode
};
