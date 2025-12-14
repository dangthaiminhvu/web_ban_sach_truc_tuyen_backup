import express from "express";
import Author from "../models/Author.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/authors
 * @desc    Lấy danh sách tất cả tác giả (Search Fullname + Tiếng Việt)
 */
router.get("/", async (req, res) => {
  try {
    const {
      search,
      firstName,
      lastName,
      email,
      address,
      gender,
      minDateOfBirth,
      maxDateOfBirth,
    } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // Danh sách các điều kiện lọc (dùng mảng cho gọn)
    const filters = [];
    filters.push({ isDeleted: { $ne: true } });

    // === 1. Xử lý Search (QUAN TRỌNG) ===
    if (search) {
      const searchRegex = search.trim(); // Trim để tránh khoảng trắng thừa gây lỗi
      filters.push({
        $or: [
          // Cách 1: Tìm trong firstName (như cũ)
          { firstName: { $regex: searchRegex, $options: "i" } },
          // Cách 2: Tìm trong lastName (như cũ)
          { lastName: { $regex: searchRegex, $options: "i" } },
          // Cách 3: Tìm trong FullName (firstName + " " + lastName)
          // Đây là cái giúp bạn tìm được "Jerry Acuff và"
          {
            $expr: {
              $regexMatch: {
                input: { $concat: ["$firstName", " ", "$lastName"] },
                regex: searchRegex,
                options: "i",
              },
            },
          },
        ],
      });
    }

    // === 2. Các filter field cụ thể ===
    if (email) filters.push({ email: { $regex: email, $options: "i" } });
    if (address) filters.push({ address: { $regex: address, $options: "i" } });
    if (gender) filters.push({ gender: gender.toUpperCase() });
    if (firstName)
      filters.push({ firstName: { $regex: firstName, $options: "i" } });
    if (lastName)
      filters.push({ lastName: { $regex: lastName, $options: "i" } });

    // === 3. Range filters ===
    if (minDateOfBirth || maxDateOfBirth) {
      const dobFilter = {};
      if (minDateOfBirth) dobFilter.$gte = new Date(minDateOfBirth);
      if (maxDateOfBirth) dobFilter.$lte = new Date(maxDateOfBirth);
      filters.push({ dateOfBirth: dobFilter });
    }

    // Tổng hợp matchStage
    const matchStage = filters.length > 0 ? { $and: filters } : {};

    // === 4. Thực thi Aggregate ===
    const result = await Author.aggregate([
      { $match: matchStage },
      { $sort: { orderDate: -1, createdAt: -1 } }, // Sort thêm createdAt để ổn định
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: page * pageSize }, { $limit: pageSize }],
        },
      },
    ]).collation({ locale: "vi", strength: 1 }); // <--- QUAN TRỌNG: Thêm Collation tiếng Việt

    const total =
      result[0].metadata.length > 0 ? result[0].metadata[0].total : 0;

    // Map data trả về (thêm fullName cho tiện dùng ở frontend)
    const data = result[0].data.map((i) => ({
      ...i,
      fullName: `${i.firstName || ""} ${i.lastName || ""}`.trim(),
    }));

    res.status(200).json({
      success: true,
      totalCount: total,
      data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
    await logService.error(`Lỗi khi xem danh sách tác giả`, null, {
      error: err.message,
    });
  }
});

/**
 * @route   GET /api/authors/trash/deleted
 * @desc    Lấy danh sách tác giả trong thùng rác
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("authors", "read"),
  async (req, res) => {
    try {
      const {
        search,
        firstName,
        lastName,
        email,
        address,
        gender,
        minDateOfBirth,
        maxDateOfBirth,
      } = req.query;

      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      const filters = [];
      filters.push({ isDeleted: true });

      if (search) {
        const searchRegex = search.trim();
        filters.push({
          $or: [
            { firstName: { $regex: searchRegex, $options: "i" } },
            { lastName: { $regex: searchRegex, $options: "i" } },
            {
              $expr: {
                $regexMatch: {
                  input: { $concat: ["$firstName", " ", "$lastName"] },
                  regex: searchRegex,
                  options: "i",
                },
              },
            },
          ],
        });
      }

      if (email) {
        filters.push({ email: { $regex: email, $options: "i" } });
      }

      if (address) {
        filters.push({ address: { $regex: address, $options: "i" } });
      }

      if (gender) {
        filters.push({ gender: gender.toUpperCase() });
      }

      if (firstName) {
        filters.push({ firstName: { $regex: firstName, $options: "i" } });
      }

      if (lastName) {
        filters.push({ lastName: { $regex: lastName, $options: "i" } });
      }

      if (minDateOfBirth || maxDateOfBirth) {
        const dobFilter = {};
        if (minDateOfBirth) dobFilter.$gte = new Date(minDateOfBirth);
        if (maxDateOfBirth) dobFilter.$lte = new Date(maxDateOfBirth);
        filters.push({ dateOfBirth: dobFilter });
      }

      const matchStage = filters.length > 0 ? { $and: filters } : {};

      const result = await Author.aggregate([
        { $match: matchStage },
        { $sort: { deletedAt: -1, createdAt: -1 } },
        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [{ $skip: page * pageSize }, { $limit: pageSize }],
          },
        },
      ]).collation({ locale: "vi", strength: 1 });

      const total =
        result[0].metadata.length > 0 ? result[0].metadata[0].total : 0;

      const data = result[0].data.map((i) => ({
        ...i,
        fullName: `${i.firstName || ""} ${i.lastName || ""}`.trim(),
      }));

      res.status(200).json({
        success: true,
        totalCount: total,
        data,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(`Lỗi khi xem thùng rác tác giả`, req.user?._id, {
        error: err.message,
      });
    }
  }
);

/**
 * @route   GET /api/authors/:id
 * @desc    Lấy chi tiết 1 tác giả
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("authors", "read"),
  async (req, res) => {
    try {
      const author = await Author.findById(req.params.id);
      if (!author)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy tác giả" });
      res.status(200).json({ success: true, data: author });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username ?? "Guest"} xem chi tiết tác giả ${
          req.params.id
        }`,
        req.user?._id ?? null,
        { error: err.message }
      );
    }
  }
);

/**
 * @route   POST /api/authors
 * @desc    Tạo mới tác giả
 */
router.post(
  "/",
  verifyToken,
  checkPermission("authors", "create"),
  async (req, res) => {
    try {
      const newAuthor = new Author(req.body);
      await newAuthor.save();
      res.status(201).json({
        success: true,
        message: "Tạo tác giả thành công",
        data: newAuthor,
      });
      await logService.info(
        `User ${req.user.username} tạo tác giả ${newAuthor._id}`,
        req.user._id,
        { authorName: newAuthor.name }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo tác giả",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo tác giả`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PUT /api/authors/:id
 * @desc    Cập nhật thông tin tác giả
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("authors", "update"),
  async (req, res) => {
    try {
      const updatedAuthor = await Author.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
      if (!updatedAuthor)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy tác giả" });
      res.status(200).json({
        success: true,
        message: "Cập nhật thành công",
        data: updatedAuthor,
      });
      await logService.info(
        `User ${req.user.username} cập nhật tác giả ${updatedAuthor._id}`,
        req.user._id,
        { changes: req.body }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Cập nhật thất bại",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} cập nhật tác giả ${req.params.id}`,
        req.user?._id,
        { error: err.message, changes: req.body }
      );
    }
  }
);

/**
 * @route   PATCH /api/authors/restore/:id
 * @desc    Khôi phục tác giả
 */
router.patch(
  "/restore/:id",
  verifyToken,
  checkPermission("authors", "update"),
  async (req, res) => {
    try {
      const author = await Author.findOneAndUpdate(
        { _id: req.params.id, isDeleted: true },
        { isDeleted: false, deletedAt: null },
        { new: true }
      );
      if (!author)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy trong thùng rác" });

      res.json({
        success: true,
        message: "Đã khôi phục tác giả",
        data: author,
      });
      await logService.info(
        `User ${req.user.username} khôi phục tác giả ${author._id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   DELETE /api/authors/:id
 * @desc    Xóa tác giả
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("authors", "delete"),
  async (req, res) => {
    try {
      const deletedAuthor = await Author.findByIdAndUpdate(
        req.params.id,
        { isDeleted: true, deletedAt: new Date() },
        { new: true }
      );
      if (!deletedAuthor)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy tác giả" });
      res
        .status(200)
        .json({ success: true, message: "Xóa tác giả thành công" });
      await logService.info(
        `User ${req.user.username} xóa tác giả ${deletedAuthor._id}`,
        req.user._id
      );
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa tác giả ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

export default router;
