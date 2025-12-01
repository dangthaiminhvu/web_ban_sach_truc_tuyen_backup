import mongoose from "mongoose";

const BookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, index: true },
    language: String,
    bookTypeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BookType",
      index: true,
    },
    publisherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Publisher",
      index: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Author",
      index: true,
    },
    translator: String,
    description: String,
    size: String,
    pageNumber: Number,
    weight: Number,
    bookCoverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BookCover",
      index: true,
    },
    coverImageUrl: String,
    reviewImageUrls: [{ type: String }],
    averageRating: { type: Number, default: 0 },
    tags: {
      type: [String],
      set: (v) => {
        if (typeof v === "string") {
          // Tách theo dấu cách
          return v
            .split(" ")
            .map((x) => x.trim())
            .filter(Boolean);
        }
        return v;
      },
    },
    quantity: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0 },

    price: { type: Number, required: true },
    oldPrice: Number,
    discount: Number,
  },
  { timestamps: true }
);

BookSchema.index({ title: "text", description: "text" });

export default mongoose.model("Book", BookSchema);
