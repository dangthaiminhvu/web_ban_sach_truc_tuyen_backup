import mongoose from "mongoose";

const BookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    language: String,
    bookTypeId: { type: mongoose.Schema.Types.ObjectId, ref: "BookType" },
    publisherId: { type: mongoose.Schema.Types.ObjectId, ref: "Publisher" },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "Author" },
    translator: String,
    description: String,
    size: String,
    pageNumber: Number,
    weight: Number,
    bookCoverId: { type: mongoose.Schema.Types.ObjectId, ref: "BookCover" },
    coverImageUrl: String,
    reviewImageUrls: [{ type: String }],
    averageRating: { type: Number, default: 0 },
    tag: String,
    quantity: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0 },

    price: { type: Number, required: true },
    oldPrice: Number,
    discount: Number,
  },
  { timestamps: true }
);

export default mongoose.model("Book", BookSchema);
