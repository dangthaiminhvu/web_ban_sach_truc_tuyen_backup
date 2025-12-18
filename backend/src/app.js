import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import "././cron/bannerStatusUpdate.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;
const httpServer = createServer(app);

// Create Socket.IO instance
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3002",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  },
});

// Make io accessible globally
global.io = io;
io.on("connection", (socket) => {
  console.log(`🟢 Socket connected: ${socket.id}`);

  // 1. Giữ nguyên logic cũ: Join theo UserId (để báo tin riêng tư)
  socket.on("join_room", (userId) => {
    socket.join(userId);
    console.log(`🔗 User ${userId} joined room`);
  });

  // 2. THÊM MỚI: Join theo Role (để Admin/Shipper nhận thông báo chung)
  socket.on("join_role_room", (role) => {
    // Chỉ cho phép các role quản trị tham gia room đặc biệt
    const allowedRoles = ["ADMIN", "MANAGER", "SHIPPER"];

    if (allowedRoles.includes(role)) {
      socket.join(role); // Ví dụ: join room tên là "ADMIN" hoặc "SHIPPER"
      console.log(`🛡️ Socket ${socket.id} joined role room: ${role}`);
    } else {
      console.log(`⚠️ Role ${role} not allowed to join system rooms`);
    }
  });

  socket.on("disconnect", () => {
    console.log(`🔴 Socket disconnected: ${socket.id}`);
  });
});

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
import accountVoucherRoutes from "./routes/accountVouchers.js";
import authRoutes from "./routes/auth.js";
import reviewRoutes from "./routes/reviews.js";
import roleRoutes from "./routes/roles.js";
import logRoutes from "./routes/logs.js";
import dashboardRoutes from "./routes/dashboard.js";
import paymentRoutes from "./routes/payments.js";
import shippingMethodRoutes from "./routes/shippingMethod.js";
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
app.use("/api/account-vouchers", accountVoucherRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/dashboards", dashboardRoutes);
app.use("/api/cloudinary", cloudinaryAssetsRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/shipping-methods", shippingMethodRoutes);
app.use("/api/addresses", addressRoutes);

app.get("/", (req, res) => {
  res.send("Backend Node.js đang chạy!");
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: "Internal Server Error" });
});

// app.use((req, res) => {
//   res.status(404).json({ success: false, message: "Route không tồn tại" });
// });

// Connect MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");
    httpServer.listen(PORT, () =>
      console.log(`🚀 Server running on port ${PORT}`)
    );
  })
  .catch((err) => console.error("❌ Database connection failed:", err));
