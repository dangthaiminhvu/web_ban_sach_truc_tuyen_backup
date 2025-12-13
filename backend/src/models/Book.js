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

    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

BookSchema.index({ title: "text", description: "text" });

const NOT_DELETED_QUERY = { isDeleted: false };

BookSchema.pre(/^find/, function (next) {
  // Nếu trong query gốc chưa có điều kiện isDeleted, thì gán mặc định là false
  if (this.getFilter().isDeleted === undefined) {
    this.where(NOT_DELETED_QUERY);
  }
  next();
});

export default mongoose.model("Book", BookSchema);
