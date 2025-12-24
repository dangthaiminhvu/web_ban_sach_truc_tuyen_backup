import mongoose from "mongoose";

const ReviewSchema = new mongoose.Schema(
  {
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: String,
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

ReviewSchema.pre(/^find/, function (next) {
  if (this.getFilter().isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
  next();
});

// Hàm tính toán lại trung bình rating
ReviewSchema.statics.calculateAverageRating = async function (bookId) {
  const stats = await this.aggregate([
    { $match: { bookId: bookId, isDeleted: { $ne: true } } },
    {
      $group: {
        _id: "$bookId",
        nRating: { $sum: 1 },
        avgRating: { $avg: "$rating" },
      },
    },
  ]);

  if (stats.length > 0) {
    await mongoose.model("Book").findByIdAndUpdate(bookId, {
      averageRating: Math.round(stats[0].avgRating * 10) / 10, // Làm tròn 1 chữ số
      totalReviews: stats[0].nRating,
    });
  } else {
    // Nếu không còn review nào
    await mongoose.model("Book").findByIdAndUpdate(bookId, {
      averageRating: 0,
      totalReviews: 0,
    });
  }
};

// Middleware gọi hàm sau khi save (Tạo mới hoặc Update)
ReviewSchema.post("save", function () {
  this.constructor.calculateAverageRating(this.bookId);
});

// Middleware xử lý trước khi xóa/cập nhật qua findOneAnd...
ReviewSchema.post(/^findOneAnd/, async function (doc) {
  if (doc) {
    await doc.constructor.calculateAverageRating(doc.bookId);
  }
});

export default mongoose.model("Review", ReviewSchema);
