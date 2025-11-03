import express from "express";
import Publisher from "../models/Publisher.js";
import verifyToken from "../middlewares/verifyToken.js";
import requireRole from "../middlewares/requireRole.js";

const router = express.Router();

/**
 * @route GET /api/publishers
 * @desc Lấy danh sách tất cả nhà xuất bản
 * @access Public
 */
router.get("/", async (req, res) => {
  try {
    const publishers = await Publisher.find();
    res
      .status(200)
      .json({ success: true, count: publishers.length, data: publishers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route GET /api/publishers/:id
 * @desc Lấy chi tiết 1 nhà xuất bản
 * @access Public
 */
router.get("/:id", async (req, res) => {
  try {
    const publisher = await Publisher.findById(req.params.id);
    if (!publisher)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy nhà xuất bản" });
    res.status(200).json({ success: true, data: publisher });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route POST /api/publishers
 * @desc Tạo mới nhà xuất bản
 * @access ADMIN
 */
router.post("/", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const { name, address, phone, email, taxCode } = req.body;
    if (!name)
      return res
        .status(400)
        .json({ success: false, message: "Thiếu dữ liệu bắt buộc: name" });

    const newPublisher = new Publisher({
      name,
      address,
      phone,
      email,
      taxCode,
    });
    await newPublisher.save();
    res.status(201).json({
      success: true,
      message: "Tạo nhà xuất bản thành công",
      data: newPublisher,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route PUT /api/publishers/:id
 * @desc Cập nhật nhà xuất bản
 * @access ADMIN
 */
router.put("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const updatedPublisher = await Publisher.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedPublisher)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy nhà xuất bản" });
    res.status(200).json({
      success: true,
      message: "Cập nhật nhà xuất bản thành công",
      data: updatedPublisher,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route DELETE /api/publishers/:id
 * @desc Xóa nhà xuất bản
 * @access ADMIN
 */
router.delete("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const deletedPublisher = await Publisher.findByIdAndDelete(req.params.id);
    if (!deletedPublisher)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy nhà xuất bản" });
    res
      .status(200)
      .json({ success: true, message: "Xóa nhà xuất bản thành công" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
