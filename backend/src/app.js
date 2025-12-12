import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import "././cron/bannerStatusUpdate.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Import routes
import bookRoutes from "./routes/books.js";
import authorRoutes from "./routes/authors.js";
import publisherRoutes from "./routes/publishers.js";
import bookTypeRoutes from "./routes/bookTypes.js";
import bookCoverRoutes from "./routes/bookCovers.js";
import accountRoutes from "./routes/accounts.js";
import cartRoutes from "./routes/carts.js";
import cartItemRoutes from "./routes/cartItems.js";
import orderRoutes from "./routes/orders.js";
import orderDetailRoutes from "./routes/orderDetails.js";
import bankRoutes from "./routes/banks.js";
import companyRoutes from "./routes/companies.js";
import branchRoutes from "./routes/branches.js";
import distributorRoutes from "./routes/distributors.js";
import postRoutes from "./routes/posts.js";
import bannerRoutes from "./routes/banners.js";
import voucherRoutes from "./routes/vouchers.js";
import authRoutes from "./routes/auth.js";
import reviewRoutes from "./routes/reviews.js";
import roleRoutes from "./routes/roles.js";
import logRoutes from "./routes/logs.js";
import cloudinaryAssetsRoutes from "./routes/cloudinaryAssets.js";
import addressRoutes from "./routes/addresses.js";

// Routes
app.use("/api/books", bookRoutes);
app.use("/api/authors", authorRoutes);
app.use("/api/publishers", publisherRoutes);
app.use("/api/book-types", bookTypeRoutes);
app.use("/api/book-covers", bookCoverRoutes);
app.use("/api/accounts", accountRoutes);
app.use("/api/carts", cartRoutes);
app.use("/api/cart-items", cartItemRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/order-details", orderDetailRoutes);
app.use("/api/banks", bankRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/branches", branchRoutes);
app.use("/api/distributors", distributorRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/banners", bannerRoutes);
app.use("/api/vouchers", voucherRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/cloudinary", cloudinaryAssetsRoutes);
app.use("/api/addresses", addressRoutes);

app.get("/", (req, res) => {
  res.send("Backend Node.js đang chạy!");
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: "Internal Server Error" });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route không tồn tại" });
});

// Connect MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => console.error("❌ Database connection failed:", err));
