const mongoose = require("mongoose");

const loginChallengeSchema = new mongoose.Schema({
  _id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },

  challengeId: {
    type: String,
    required: true
  },

  codeHash: {
    type: String,
    required: true
  },

  expiresAt: {
    type: Date,
    required: true,
    expires: 0
  },

  attemptsRemaining: {
    type: Number,
    default: 5
  }
});

module.exports = mongoose.model(
  "LoginChallenge",
  loginChallengeSchema
);
