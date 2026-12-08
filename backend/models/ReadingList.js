
const mongoose = require("mongoose");

const readingListSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    bookId: {
      type: String,
      required: true,
      maxlength: 100
    },

    title: {
      type: String,
      required: true,
      maxlength: 500
    },

    author: {
      type: String,
      default: "Unknown Author",
      maxlength: 1000
    },

    year: {
      type: Number,
      default: null
    },

    coverId: {
      type: Number,
      default: null
    },

    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: null
    },

    ratingCount: {
      type: Number,
      min: 0,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Prevent a user from saving the same book twice
readingListSchema.index(
  { userId: 1, bookId: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "ReadingList",
  readingListSchema
);
