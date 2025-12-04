import express from "express";
import Cart from "../models/Cart.js";
import CartItem from "../models/CartItem.js";
import Book from "../models/Book.js"; // Import model Book
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

// --- GET CART (Xử lý thủ công thay vì populate để tránh lỗi CastError) ---
router.get("/", verifyToken, checkPermission("carts", "read"), async (req, res) => {
  try {
    const userId = req.user._id;
    // Tìm giỏ hàng của user
    const cart = await Cart.findOne({ accountId: userId });

    if (!cart) {
      return res.status(200).json({ success: true, data: [] });
    }

    // Tìm tất cả item trong giỏ
    const items = await CartItem.find({ cartId: cart._id });

    // Lấy danh sách bookId từ items
    const bookIds = items.map(item => item.bookId);

    // Tìm sách theo danh sách ID (Có xử lý lỗi ID không chuẩn)
    let books = [];
    try {
        // Cố gắng tìm sách. Nếu bookId là chuỗi "1", "2" và DB lưu ObjectId -> sẽ không tìm thấy bằng $in chuẩn
        // Nên ta sẽ tìm tất cả sách rồi map thủ công (hoặc query linh hoạt nếu DB book dùng id string)
        
        // Cách an toàn nhất: Query tất cả sách có id nằm trong danh sách (bỏ qua lỗi cast)
        // Nếu Book model dùng _id là ObjectId, ta phải filter những ID hợp lệ trước
        const validObjectIds = bookIds.filter(id => id.match(/^[0-9a-fA-F]{24}$/));
        
        // Nếu bạn đang dùng dữ liệu giả với _id là string "1", "2" trong bảng Book -> thì cứ query bình thường
        // Nếu bảng Book thực tế dùng ObjectId -> Thì query validObjectIds
        
        // GIẢ ĐỊNH: Bảng Book của bạn cũng đang chứa dữ liệu giả ID "1", "2"? 
        // Hoặc bảng Book là ObjectId thật nhưng bạn đang fake ID ở frontend?
        
        // -> Để an toàn tuyệt đối: Ta sẽ không query Book nếu ID không chuẩn ObjectId, 
        // TRỪ KHI: Schema Book của bạn cho phép _id là String.
        
        // GIẢI PHÁP TẠM THỜI CHO DỮ LIỆU LAI TẠP:
        // Ta sẽ map thủ công từng item.
        
        // 1. Fetch sách (chỉ fetch những cái hợp lệ ObjectId để tránh crash)
        const objectIdIds = bookIds.filter(id => typeof id === 'string' && id.length === 24);
        const dbBooks = await Book.find({ _id: { $in: objectIdIds } });
        books = dbBooks;

    } catch (e) {
        console.warn("Lỗi khi fetch books:", e.message);
    }

    // Map dữ liệu để trả về
    const resultItems = items.map(item => {
        // Tìm sách tương ứng trong mảng books đã fetch
        // Lưu ý: So sánh string để chính xác
        const book = books.find(b => b._id.toString() === item.bookId.toString());
        
        return {
            _id: item._id,
            quantity: item.quantity,
            price: item.price,
            book: book || { 
                // Nếu không tìm thấy sách (do ID giả "1", "2"), trả về object giả để Frontend không lỗi hiển thị
                _id: item.bookId,
                title: `Sản phẩm (ID: ${item.bookId})`, 
                coverImage: "https://via.placeholder.com/150",
                price: item.price
            }
        };
    });

    const result = [{
        ...cart.toObject(),
        items: resultItems
    }];

    res.status(200).json({
      success: true,
      totalCount: 1,
      data: result,
    });

  } catch (err) {
    console.error("Lỗi GET cart:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- CÁC ROUTE KHÁC GIỮ NGUYÊN ---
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