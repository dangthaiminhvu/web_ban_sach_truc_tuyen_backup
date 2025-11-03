import express from "express";
import Distributor from "../models/Distributor.js";
import verifyToken from "../middlewares/verifyToken.js";
import requireRole from "../middlewares/requireRole.js";

const router = express.Router();

/**
 * @route   GET /api/distributors
 * @desc    Lấy danh sách tất cả đại lý/nhà phân phối
 * @access  Public
 */
router.get("/", async (req, res) => {
  try {
    const distributors = await Distributor.find().populate("companyId", "name");
    res
      .status(200)
      .json({ success: true, count: distributors.length, data: distributors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/distributors/:id
 * @desc    Lấy chi tiết một distributor
 * @access  Public
 */
router.get("/:id", async (req, res) => {
  try {
    const distributor = await Distributor.findById(req.params.id).populate(
      "companyId",
      "name"
    );
    if (!distributor)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy distributor" });
    res.status(200).json({ success: true, data: distributor });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   POST /api/distributors
 * @desc    Tạo mới distributor
 * @access  ADMIN
 */
router.post("/", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const newDistributor = new Distributor(req.body);
    await newDistributor.save();
    res.status(201).json({
      success: true,
      message: "Tạo distributor thành công",
      data: newDistributor,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Không thể tạo distributor",
      error: err.message,
    });
  }
});

/**
 * @route   PUT /api/distributors/:id
 * @desc    Cập nhật distributor
 * @access  ADMIN
 */
router.put("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const updatedDistributor = await Distributor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedDistributor)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy distributor" });
    res.status(200).json({
      success: true,
      message: "Cập nhật thành công",
      data: updatedDistributor,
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
 * @route   DELETE /api/distributors/:id
 * @desc    Xóa distributor
 * @access  ADMIN
 */
router.delete("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const deletedDistributor = await Distributor.findByIdAndDelete(
      req.params.id
    );
    if (!deletedDistributor)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy distributor" });
    res
      .status(200)
      .json({ success: true, message: "Xóa distributor thành công" });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Lỗi server", error: err.message });
  }
});

export default router;
