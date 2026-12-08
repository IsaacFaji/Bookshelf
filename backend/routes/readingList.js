const express = require("express");
const mongoose = require("mongoose");
const ReadingList = require("../models/ReadingList");
const authenticateToken = require("../middleware/auth");
const router = express.Router();

router.use(authenticateToken);

router.get("/", async (req, res) => {
  try {
    const books = await ReadingList.find({
      userId: req.userId
    }).sort({ createdAt: -1 });

    return res.status(200).json({ books });

  } catch (error) {
    console.error("Reading list retrieval failed:", error.name);

    return res.status(500).json({
      message: "Unable to retrieve reading list."
    });
  }
});

router.post("/", async (req, res) => {
  try {
    const {
      bookId,
      title,
      author,
      year,
      coverId,
      rating,
      ratingCount
    } = req.body || {};

    if (
      typeof bookId !== "string" ||
      !/^\/works\/OL\d+W$/.test(bookId) ||
      typeof title !== "string" ||
      !title.trim() ||
      title.length > 500
    ) {
      return res.status(400).json({
        message: "Invalid book information."
      });
    }

    if (
      (author != null &&
        (typeof author !== "string" || author.length > 1000)) ||

      (year != null && !Number.isInteger(year)) ||

      (coverId != null &&
        (!Number.isInteger(coverId) || coverId <= 0)) ||

      (rating != null &&
        (typeof rating !== "number" ||
         !Number.isFinite(rating) ||
         rating < 0 || rating > 5)) ||

      (ratingCount != null &&
        (!Number.isInteger(ratingCount) || ratingCount < 0))
    ) {
      return res.status(400).json({
        message: "Invalid book information."
      });
    }

    const book = await ReadingList.create({
      userId: req.userId,
      bookId,
      title: title.trim(),
      author: author?.trim() || "Unknown Author",
      year: year ?? null,
      coverId: coverId ?? null,
      rating: rating ?? null,
      ratingCount: ratingCount ?? 0
    });

    console.log("Reading list: book added", {
      userId: req.userId,
      bookId: book.bookId
    });

    return res.status(201).json({
      message: "Book added to reading list.",
      book
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This book is already in your reading list."
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Invalid book information."
      });
    }

    console.error("Reading list addition failed:", error.name);

    return res.status(500).json({
      message: "Unable to save book."
    });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        message: "Invalid reading list item ID."
      });
    }

    const book = await ReadingList.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!book) {
      return res.status(404).json({
        message: "Book not found in your reading list."
      });
    }

    console.log("Reading list: book removed", {
      userId: req.userId,
      bookId: book.bookId
    });

    return res.status(200).json({
      message: "Book removed from reading list."
    });

  } catch (error) {
    console.error("Reading list removal failed:", error.name);

    return res.status(500).json({
      message: "Unable to remove book."
    });
  }
});

module.exports = router;
