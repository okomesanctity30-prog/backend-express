import Book from "../model/book.model.js";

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
    const title = req.title;
    const author = req.body.author;
    const year = req.body.year;

    const book = await Book.create({
      title: title,
      author: author,
      year: year,
    });

    res.status(201).json({
      message: "Book crated successfully",
      data: book,
    });
  } catch (error) {
    res.status(500).json({
      mesage: "Something went wrong, please try again",
    });
  }
};

const updateBook = async (req, res) => {
  try {
    const bookId = req.params.id;
    const title = req.body.title;
    const year = req.body.year;

    const book = await Book.findByIdAndUpdate(
      bookId,
      {
        title: title,
        year: year,
      },
      { new: true },
    );

    res.status(200).json({
      message: "Book fetched successfully",
      data: book,
    });
  } catch (error) {
    res.status(500).json({
      mesage: "Something went wrong, please try again",
    });
  }
};

const deleteBook = async (req, res) => {
  try {
    const bookId = req.params.id;
    const book = await Book.findByIdAndDelete(bookId);

    if (!book) {
      res.status(404).json({
        message: "Book not found",
      });
    } else {
      res.status(204);
    }
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong, please try aagain",
    });
  }
};

export { getBooks, getBookById, createBook, updateBook, deleteBook };
