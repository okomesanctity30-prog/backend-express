import mongoose from "mongoose";

const BookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Book title is required"],
      trim: true,
      maxLength: [100, "Book title cannot exceed 100 characters"],
    },

    author: {
      type: String,
      required: [true, "Author name is required"],
      trim: true,
    },

    year: {
      type: Number,
      required: [true, "Publication year is required"],
      min: [1000, "Publication year must be at least this 1000 "],
      max: [new Date().getFullYear(), "Publication year must be in this year"],
    },

    cover_page: {
      url: {
        type: String,
        default: "",
      },
      publicId: {
        type: String,
        default: "",
      },
    },

    //   created_at: {
    //     type: Date,
    //     default: Date.now,
    //   },

    //   updated_at: {
    //     type: Date,
    //     default: Date.now,
    //   }
  },
  { timestamps: true },
);

const Book = mongoose.model("Book", BookSchema);
export default Book;
