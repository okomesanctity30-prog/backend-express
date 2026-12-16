import Book from "../models/book.model.js";
import cloudinary from "../config/cloudinary.js";
import uploadToCloudinary from "../helpers/cloudinary.helper.js";
import fs from "fs";

const getBooks = async (req, res) => {
  try {
    const books = await Book.find();
    if (books?.length > 0) {
      res.status(200).json({
        message: "Books fetched successfully",
        data: books,
      });
    } else {
      res.status(404).json({
        message: "Book not found",
      });
    }
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

const getBookById = async (req, res) => {
  try {
    const bookId = req.params.id;
    const book = await Book.findById(bookId);

    if (!book) {
      res.status(404).json({
        message: "Book not found",
      });
    } else {
      res.status(200).json({
        message: "Book fetched successfully",
        data: book,
      });
    }
  } catch (error) {
    res.status(500).json({
      mesage: "Something went wrong, please try again",
    });
  }
};

const createBook = async (req, res) => {
  try {
    const { title, author, year } = req.body;

    let cover_page = { url: "", publicId: "" };
    if (req.file) {
      const { url, publicId } = await uploadToCloudinary(req.file.path);
      cover_page = { url, publicId };
      fs.unlinkSync(req.file.path);
    }

    const book = await Book.create({
      title: title,
      author: author,
      year: year,
      cover_page: cover_page,
    });

    res.status(201).json({
      message: "Book created successfully",
      data: book,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Something went wrong, please try again",
    });
  }
};

const updateBook = async (req, res) => {
  try {
    const bookId = req.params.id;
    const title = req.body.title;
    const year = req.body.year;

    const book = await Book.findById(bookId);

    if (!book) {
      res.status(404).json({
        message: "Book not found",
      });
    }

    let cover_page = { url: "", publicId: "" };
    if (req.file) {
      if (book.cover_page?.publicId) {
        try {
          await cloudinary.uploader.destroy(book.cover_page.publicId);
        } catch (error) {
          console.error("Error while deleting file from cloudinary");
        }
      }

      const { url, publicId } = await uploadToCloudinary(req.file.path);
      cover_page = { url, publicId };
      fs.unlinkSync(req.file.path);
    }

    const updatedBook = await Book.findByIdAndUpdate(
      bookId,
      {
        title: title,
        year: year,
        cover_page: cover_page,
      },
      { new: true },
    );

    res.status(200).json({
      message: "Book updated successfully",
      data: updatedBook,
    });
  } catch (error) {
    console.error("Error updating book:", error);
    res.status(500).json({
      message: "Something went wrong, please try again",
    });
  }
};

const deleteBook = async (req, res) => {
  try {
    const bookId = req.params.id;
    const book = await Book.findById(bookId);

    if (!book) {
      res.status(404).json({
        message: "Book not found",
      });
    } else {
      if (book.cover_page?.publicId) {
        try {
          await cloudinary.uploader.destroy(book.cover_page.publicId);
        } catch (error) {
          console.error("Error deleting file from cloudinary", error);
        }
      }

      await Book.findByIdAndDelete(bookId);
    }

    res.status(204).json({
      message: "Book deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong, please try again",
    });
  }
};

export { getBooks, getBookById, createBook, updateBook, deleteBook };
