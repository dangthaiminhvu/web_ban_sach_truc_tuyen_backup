import express from "express";
import Bank from "../models/Bank.js";
import verifyToken from "../middlewares/verifyToken.js";
import requireRole from "../middlewares/requireRole.js";

const router = express.Router();

/**
 * @route   GET /api/banks
 * @desc    Lấy danh sách tất cả ngân hàng
 * @access  Public
 */
router.get("/", async (req, res) => {
  try {
    const banks = await Bank.find().populate("companyId", "name taxCode");
    res.status(200).json({ success: true, count: banks.length, data: banks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/banks/:id
 * @desc    Lấy chi tiết 1 ngân hàng
 * @access  Public
 */
router.get("/:id", async (req, res) => {
  try {
    const bank = await Bank.findById(req.params.id).populate(
      "companyId",
      "name taxCode"
    );
    if (!bank)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy ngân hàng" });
    res.status(200).json({ success: true, data: bank });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   POST /api/banks
 * @desc    Tạo mới ngân hàng
 * @access  ADMIN
 */
router.post("/", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const newBank = new Bank(req.body);
    await newBank.save();
    res.status(201).json({
      success: true,
      message: "Tạo ngân hàng thành công",
      data: newBank,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Không thể tạo ngân hàng",
      error: err.message,
    });
  }
});

/**
 * @route   PUT /api/banks/:id
 * @desc    Cập nhật ngân hàng
 * @access  ADMIN
 */
router.put("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const updatedBank = await Bank.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updatedBank)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy ngân hàng" });
    res.status(200).json({
      success: true,
      message: "Cập nhật thành công",
      data: updatedBank,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Cập nhật thất bại",
      error: err.message,
    });
  }
});

/**
 * @route   DELETE /api/banks/:id
 * @desc    Xóa ngân hàng
 * @access  ADMIN
 */
router.delete("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const deletedBank = await Bank.findByIdAndDelete(req.params.id);
    if (!deletedBank)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy ngân hàng" });
    res
      .status(200)
      .json({ success: true, message: "Xóa ngân hàng thành công" });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Lỗi server", error: err.message });
  }
});

export default router;
