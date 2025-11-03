import express from "express";
import Voucher from "../models/Voucher.js";
import verifyToken from "../middlewares/verifyToken.js";
import requireRole from "../middlewares/requireRole.js";

const router = express.Router();

/**
 * @route GET /api/vouchers
 * @desc Lấy danh sách voucher
 * @access Public
 */
router.get("/", async (req, res) => {
  try {
    const vouchers = await Voucher.find();
    res
      .status(200)
      .json({ success: true, count: vouchers.length, data: vouchers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route GET /api/vouchers/:id
 * @desc Lấy chi tiết 1 voucher
 * @access Public
 */
router.get("/:id", async (req, res) => {
  try {
    const voucher = await Voucher.findById(req.params.id);
    if (!voucher)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy voucher" });
    res.status(200).json({ success: true, data: voucher });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route POST /api/vouchers
 * @desc Tạo voucher mới
 * @access ADMIN
 */
router.post("/", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const newVoucher = new Voucher(req.body);
    await newVoucher.save();
    res.status(201).json({
      success: true,
      message: "Tạo voucher thành công",
      data: newVoucher,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/**
 * @route PUT /api/vouchers/:id
 * @desc Cập nhật voucher
 * @access ADMIN
 */
router.put("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const updatedVoucher = await Voucher.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedVoucher)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy voucher" });
    res.status(200).json({
      success: true,
      message: "Cập nhật voucher thành công",
      data: updatedVoucher,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/**
 * @route DELETE /api/vouchers/:id
 * @desc Xóa voucher
 * @access ADMIN
 */
router.delete("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const deletedVoucher = await Voucher.findByIdAndDelete(req.params.id);
    if (!deletedVoucher)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy voucher" });
    res.status(200).json({ success: true, message: "Xóa voucher thành công" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
