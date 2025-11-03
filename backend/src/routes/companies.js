import express from "express";
import Company from "../models/Company.js";
import verifyToken from "../middlewares/verifyToken.js";
import requireRole from "../middlewares/requireRole.js";

const router = express.Router();

/**
 * @route   GET /api/companies
 * @desc    Lấy danh sách tất cả công ty
 * @access  Public
 */
router.get("/", async (req, res) => {
  try {
    const companies = await Company.find();
    res
      .status(200)
      .json({ success: true, count: companies.length, data: companies });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/companies/:id
 * @desc    Lấy chi tiết một công ty
 * @access  Public
 */
router.get("/:id", async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy công ty" });
    res.status(200).json({ success: true, data: company });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   POST /api/companies
 * @desc    Tạo mới một công ty
 * @access  ADMIN
 */
router.post("/", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const newCompany = new Company(req.body);
    await newCompany.save();
    res.status(201).json({
      success: true,
      message: "Tạo công ty thành công",
      data: newCompany,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Không thể tạo công ty",
      error: err.message,
    });
  }
});

/**
 * @route   PUT /api/companies/:id
 * @desc    Cập nhật thông tin công ty
 * @access  ADMIN
 */
router.put("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const updatedCompany = await Company.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedCompany)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy công ty" });
    res.status(200).json({
      success: true,
      message: "Cập nhật thành công",
      data: updatedCompany,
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
 * @route   DELETE /api/companies/:id
 * @desc    Xóa công ty
 * @access  ADMIN
 */
router.delete("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const deletedCompany = await Company.findByIdAndDelete(req.params.id);
    if (!deletedCompany)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy công ty" });
    res.status(200).json({ success: true, message: "Xóa công ty thành công" });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Lỗi server", error: err.message });
  }
});

export default router;
