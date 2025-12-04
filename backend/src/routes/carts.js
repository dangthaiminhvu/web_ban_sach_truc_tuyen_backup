import express from "express";
import Cart from "../models/Cart.js";
import CartItem from "../models/CartItem.js";
import Book from "../models/Book.js"; // Import model Book
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

// --- API LẤY GIỎ HÀNG ---
router.get("/", verifyToken, checkPermission("carts", "read"), async (req, res) => {
  try {
    const userId = req.user._id;
    // Tìm giỏ hàng của user
    let carts = await Cart.find({ accountId: userId }).populate("accountId", "username email");

    // Lấy items và populate sách
    const result = await Promise.all(carts.map(async (cart) => {
      const items = await CartItem.find({ cartId: cart._id })
        .populate("bookId", "title coverImage coverImageUrl price"); // Tự động map sang bảng Book
      
      return {
        ...cart.toObject(),
        items: items.map(item => ({
          ...item.toObject(),
          book: item.bookId // Mongoose tự gán object book vào đây
        }))
      };
    }));

    res.status(200).json({
      success: true,
      totalCount: result.length,
      data: result,
    });

  } catch (err) {
    console.error("Lỗi lấy giỏ hàng:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- CÁC ROUTE KHÁC GIỮ NGUYÊN ---
router.get("/:id", verifyToken, checkPermission("carts", "read"), async (req, res) => {
    try {
      const cart = await Cart.findById(req.params.id);
      if(!cart) return res.status(404).json({success: false, message: "Not found"});
      const items = await CartItem.find({ cartId: cart._id }).populate("bookId");
      res.status(200).json({ success: true, data: { ...cart.toObject(), items } });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
});

router.post("/", verifyToken, async (req, res) => {
  try {
    const existingCart = await Cart.findOne({ accountId: req.user._id });
    if (existingCart) {
      return res.status(200).json({ success: true, message: "Đã có giỏ", data: existingCart });
    }
    const newCart = new Cart({ accountId: req.user._id });
    await newCart.save();
    res.status(201).json({ success: true, message: "Tạo giỏ thành công", data: newCart });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put("/:id", verifyToken, checkPermission("carts", "update"), async (req, res) => {
  try {
    const updatedCart = await Cart.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, data: updatedCart });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete("/:id", verifyToken, checkPermission("carts", "delete"), async (req, res) => {
  try {
    await Cart.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Xóa giỏ thành công" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;