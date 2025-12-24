import express from "express";
import mongoose from "mongoose";
import Book from "../models/Book.js";
import logService from "../services/logService.js";
import BookType from "../models/BookType.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";
import applyBookDiscount from "../middlewares/applyBookDiscount.js";

const router = express.Router();

/**
 * @route   GET /api/books
 * @desc    Lấy danh sách sách + filter cực mạnh + phân trang
 * @access  Public
 */
router.get("/", async (req, res) => {
  try {
    const {
      search,
      authorName,
      publisherName,
      bookTypeName, // backward-compatible single name
      bookTypeNames, // NEW: accept array or comma-separated list
      bookCoverName,
      language,
      translator,
      size,

      // Range filters
      minPageNumber,
      maxPageNumber,
      minWeight,
      maxWeight,
      minPrice,
      maxPrice,
      minOldPrice,
      maxOldPrice,
      minDiscount,
      maxDiscount,
      minAverageRating,
      maxAverageRating,
      minQuantity,
      maxQuantity,
      minSoldCount,
      maxSoldCount,
      sort,
    } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // === 1. Filter TRƯỚC lookup (chỉ dùng field gốc của Book) ===
    const preLookupFilters = [];

    preLookupFilters.push({ isDeleted: false });

    // Global search trên title + tags
    if (search) {
      preLookupFilters.push({
        $or: [
          { title: { $regex: search, $options: "i" } },
          { tags: { $regex: search, $options: "i" } },
        ],
      });
    }

    // Filter text trực tiếp trên Book
    if (language)
      preLookupFilters.push({ language: { $regex: language, $options: "i" } });
    if (translator)
      preLookupFilters.push({
        translator: { $regex: translator, $options: "i" },
      });
    if (size) preLookupFilters.push({ size: { $regex: size, $options: "i" } });

    // Helper thêm range (numeric)
    const addRange = (field, min, max) => {
      if (min !== undefined || max !== undefined) {
        const range = {};
        if (min !== undefined) range.$gte = parseFloat(min);
        if (max !== undefined) range.$lte = parseFloat(max);
        preLookupFilters.push({ [field]: range });
      }
    };

    addRange("pageNumber", minPageNumber, maxPageNumber);
    addRange("weight", minWeight, maxWeight);
    addRange("price", minPrice, maxPrice);
    addRange("oldPrice", minOldPrice, maxOldPrice);
    addRange("discount", minDiscount, maxDiscount);
    addRange("averageRating", minAverageRating, maxAverageRating);
    addRange("quantity", minQuantity, maxQuantity);
    addRange("soldCount", minSoldCount, maxSoldCount);

    // --- OPTIMIZATION: If frontend supplies bookTypeNames (array or CSV),
    // try to resolve them to BookType IDs and filter by bookTypeId early
    if (bookTypeNames) {
      const namesArray = Array.isArray(bookTypeNames)
        ? bookTypeNames.map((n) => String(n).trim())
        : String(bookTypeNames)
            .split(",")
            .map((n) => n.trim())
            .filter(Boolean);

      if (namesArray.length > 0) {
        try {
          const matchedTypes = await BookType.find({
            name: { $in: namesArray },
          })
            .select("_id")
            .lean();
          const ids = matchedTypes.map((t) => t._id);
          // If we found matching IDs, filter by bookTypeId to avoid heavy lookup-filter
          if (ids.length > 0) {
            preLookupFilters.push({ bookTypeId: { $in: ids } });
          } else {
            // No types matched - ensure empty result set
            preLookupFilters.push({ _id: { $in: [] } });
          }
        } catch (e) {
          // on error, skip optimization and let post-lookup filtering handle it
          console.warn("Error resolving bookTypeNames to IDs:", e.message);
        }
      }
    }

    const preMatch =
      preLookupFilters.length > 0 ? { $and: preLookupFilters } : {};

    // === 2. Filter SAU lookup (dùng field từ các collection con) ===
    const postLookupFilters = [];

    if (authorName) {
      postLookupFilters.push({
        $or: [
          { "author.fullName": { $regex: authorName.trim(), $options: "i" } },
          {
            $expr: {
              $regexMatch: {
                input: {
                  $concat: ["$author.firstName", " ", "$author.lastName"],
                },
                regex: authorName.trim(),
                options: "i",
              },
            },
          },
        ],
      });
    }
    if (publisherName) {
      postLookupFilters.push({
        "publisher.name": { $regex: publisherName, $options: "i" },
      });
    }
    if (bookTypeName) {
      postLookupFilters.push({
        "bookType.name": { $regex: bookTypeName, $options: "i" },
      });
    }
    if (bookCoverName) {
      postLookupFilters.push({
        "bookCover.name": { $regex: bookCoverName, $options: "i" },
      });
    }

    const postMatch =
      postLookupFilters.length > 0 ? { $and: postLookupFilters } : {};

    let sortStage = { createdAt: -1 };

    if (sort) {
      // Nếu client gửi "-soldCount" -> field: soldCount, order: -1
      // Nếu client gửi "price"       -> field: price, order: 1
      const sortStr = String(sort);
      const isDesc = sortStr.startsWith("-");
      const sortField = isDesc ? sortStr.substring(1) : sortStr;
      const sortOrder = isDesc ? -1 : 1;

      sortStage = { [sortField]: sortOrder };
    }

    // === 3. Pipeline chính ===
    const pipeline = [
      // Lọc trước (tối ưu index)
      { $match: preMatch },

      // Lookup tất cả quan hệ
      {
        $lookup: {
          from: "authors",
          localField: "authorId",
          foreignField: "_id",
          as: "author",
        },
      },
      { $unwind: { path: "$author", preserveNullAndEmptyArrays: true } },

      {
        $lookup: {
          from: "publishers",
          localField: "publisherId",
          foreignField: "_id",
          as: "publisher",
        },
      },
      { $unwind: { path: "$publisher", preserveNullAndEmptyArrays: true } },

      {
        $lookup: {
          from: "booktypes",
          localField: "bookTypeId",
          foreignField: "_id",
          as: "bookType",
        },
      },
      { $unwind: { path: "$bookType", preserveNullAndEmptyArrays: true } },

      {
        $lookup: {
          from: "bookcovers",
          localField: "bookCoverId",
          foreignField: "_id",
          as: "bookCover",
        },
      },
      { $unwind: { path: "$bookCover", preserveNullAndEmptyArrays: true } },

      // Lọc sau lookup
      ...(Object.keys(postMatch).length > 0 ? [{ $match: postMatch }] : []),

      { $sort: sortStage },

      // Phân trang
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: page * pageSize }, { $limit: pageSize }],
        },
      },
    ];

    const result = await Book.aggregate(pipeline).collation({
      locale: "vi",
      strength: 1,
    });
    const total = result[0]?.metadata[0]?.total || 0;

    res.status(200).json({
      success: true,
      totalCount: total,
      data: result[0].data || [],
    });
  } catch (err) {
    console.error(err);
    await logService.error(`Lỗi khi xem danh sách sách`, null, {
      error: err.message,
      stack: err.stack,
    });
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/list-filter", async (req, res) => {
  const books = await Book.find().select("_id title").lean();
  res.json({ success: true, data: books });
});

/**
 * @route   GET /api/books/trash/deleted-books
 * @desc    Lấy danh sách sách trong thùng rác (Có Filter + Phân trang xịn)
 * @access  Admin/Manager
 */
router.get(
  "/trash/deleted-books",
  verifyToken,
  checkPermission("books", "update"), // Giữ nguyên bảo mật
  async (req, res) => {
    try {
      // 1. Lấy tất cả query params y hệt trang danh sách chính
      const {
        search,
        authorName,
        publisherName,
        bookTypeName,
        bookCoverName,
        language,
        translator,
        size,

        // Range filters
        minPageNumber,
        maxPageNumber,
        minWeight,
        maxWeight,
        minPrice,
        maxPrice,
        minOldPrice,
        maxOldPrice,
        minDiscount,
        maxDiscount,
        minAverageRating,
        maxAverageRating,
        minQuantity,
        maxQuantity,
        minSoldCount,
        maxSoldCount,
        sort,
      } = req.query;

      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      // === 2. Filter TRƯỚC lookup ===
      const preLookupFilters = [];

      // Chỉ lấy sách ĐÃ XÓA
      preLookupFilters.push({ isDeleted: true });

      // -- Copy logic Filter từ trang chính xuống --
      // Global search
      if (search) {
        preLookupFilters.push({
          $or: [
            { title: { $regex: search, $options: "i" } },
            { tags: { $regex: search, $options: "i" } },
          ],
        });
      }

      if (language)
        preLookupFilters.push({
          language: { $regex: language, $options: "i" },
        });
      if (translator)
        preLookupFilters.push({
          translator: { $regex: translator, $options: "i" },
        });
      if (size)
        preLookupFilters.push({ size: { $regex: size, $options: "i" } });

      const addRange = (field, min, max) => {
        if (min !== undefined || max !== undefined) {
          const range = {};
          if (min !== undefined) range.$gte = parseFloat(min);
          if (max !== undefined) range.$lte = parseFloat(max);
          preLookupFilters.push({ [field]: range });
        }
      };

      addRange("pageNumber", minPageNumber, maxPageNumber);
      addRange("weight", minWeight, maxWeight);
      addRange("price", minPrice, maxPrice);
      addRange("oldPrice", minOldPrice, maxOldPrice);
      addRange("discount", minDiscount, maxDiscount);
      addRange("averageRating", minAverageRating, maxAverageRating);
      addRange("quantity", minQuantity, maxQuantity);
      addRange("soldCount", minSoldCount, maxSoldCount);

      const preMatch =
        preLookupFilters.length > 0 ? { $and: preLookupFilters } : {};

      // === 3. Filter SAU lookup ===
      const postLookupFilters = [];
      if (authorName) {
        postLookupFilters.push({
          $or: [
            { "author.fullName": { $regex: authorName.trim(), $options: "i" } },
            {
              $expr: {
                $regexMatch: {
                  input: {
                    $concat: ["$author.firstName", " ", "$author.lastName"],
                  },
                  regex: authorName.trim(),
                  options: "i",
                },
              },
            },
          ],
        });
      }
      if (publisherName)
        postLookupFilters.push({
          "publisher.name": { $regex: publisherName, $options: "i" },
        });
      if (bookTypeName)
        postLookupFilters.push({
          "bookType.name": { $regex: bookTypeName, $options: "i" },
        });
      if (bookCoverName)
        postLookupFilters.push({
          "bookCover.name": { $regex: bookCoverName, $options: "i" },
        });

      const postMatch =
        postLookupFilters.length > 0 ? { $and: postLookupFilters } : {};

      // === 4. Xử lý Sort ===
      let sortStage = { deletedAt: -1 }; // Mặc định sort theo ngày xóa mới nhất
      if (sort) {
        const sortStr = String(sort);
        const isDesc = sortStr.startsWith("-");
        const sortField = isDesc ? sortStr.substring(1) : sortStr;
        const sortOrder = isDesc ? -1 : 1;
        sortStage = { [sortField]: sortOrder };
      }

      // === 5. Pipeline (Copy y hệt) ===
      const pipeline = [
        { $match: preMatch },
        // Lookup Author
        {
          $lookup: {
            from: "authors",
            localField: "authorId",
            foreignField: "_id",
            as: "author",
          },
        },
        { $unwind: { path: "$author", preserveNullAndEmptyArrays: true } },
        // Lookup Publisher
        {
          $lookup: {
            from: "publishers",
            localField: "publisherId",
            foreignField: "_id",
            as: "publisher",
          },
        },
        { $unwind: { path: "$publisher", preserveNullAndEmptyArrays: true } },
        // Lookup BookType
        {
          $lookup: {
            from: "booktypes",
            localField: "bookTypeId",
            foreignField: "_id",
            as: "bookType",
          },
        },
        { $unwind: { path: "$bookType", preserveNullAndEmptyArrays: true } },
        // Lookup BookCover
        {
          $lookup: {
            from: "bookcovers",
            localField: "bookCoverId",
            foreignField: "_id",
            as: "bookCover",
          },
        },
        { $unwind: { path: "$bookCover", preserveNullAndEmptyArrays: true } },

        // Filter sau khi đã có thông tin Author/Publisher...
        ...(Object.keys(postMatch).length > 0 ? [{ $match: postMatch }] : []),

        { $sort: sortStage },

        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [{ $skip: page * pageSize }, { $limit: pageSize }],
          },
        },
      ];

      const result = await Book.aggregate(pipeline).collation({
        locale: "vi",
        strength: 1,
      });
      const total = result[0]?.metadata[0]?.total || 0;

      res.status(200).json({
        success: true,
        // Frontend đang mong đợi 'totalCount', nên trả về đúng key này
        totalCount: total,
        data: result[0].data || [],
      });
    } catch (err) {
      console.error(err);
      await logService.error(`Lỗi khi xem thùng rác`, req.user?._id, {
        error: err.stack,
      });
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   GET /api/books/:id
 * @desc    Lấy chi tiết 1 sách
 */
router.get("/:id", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate("authorId", "firstName lastName")
      .populate("publisherId", "name")
      .populate("bookTypeId", "name");

    if (!book) return res.status(404).json({ message: "Không tìm thấy sách" });
    res.json(book);
  } catch (err) {
    res.status(500).json({ error: err.stack });
    await logService.error(
      `Lỗi khi User ${req.user?.username ?? "Guest"} xem chi tiết sách ${
        req.params.id
      }`,
      req.user?._id ?? null,
      { error: err.stack }
    );
  }
});

/**
 * @route   // GET /api/books/by-type/:typeId
 * @desc    Lấy sách theo thể loại
 */
router.get("/by-type/:slug", async (req, res) => {
  try {
    const { slug } = req.params; // Đổi tên param thành slug nếu muốn, hoặc giữ typeId nhưng treat as slug
    const limit = parseInt(req.query.limit) || 10;

    const bookType = await BookType.findOne({ slug });
    if (!bookType)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy loại sách" });

    const books = await Book.find({ bookTypeId: bookType._id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("authorId", "firstName lastName")
      .populate("publisherId", "name")
      .populate("bookTypeId", "name");

    res.json({ success: true, data: books });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username ?? "Guest"} xem sách theo thể loại ${
        req.params.typeId ?? null
      }`,
      req.user?._id ?? null,
      { error: err.stack }
    );
  }
});

/**
 * @route   GET /api/books/by-parent-type/:parentSlug
 * @desc    Lấy sách theo loại: Nếu là cha thì lấy cả con, nếu là con thì lấy chính nó
 */
router.get("/by-parent-type/:parentSlug", async (req, res) => {
  try {
    const { parentSlug } = req.params;
    const limit = Number(req.query.limit ?? 12);

    // 1. Tìm thể loại tương ứng với slug (có thể là cha hoặc con)
    const targetType = await BookType.findOne({ slug: parentSlug });
    if (!targetType)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy loại sách" });

    // 2. Tìm tất cả các loại con thuộc về loại này (nếu targetType là cha)
    const childTypes = await BookType.find({ parent: targetType._id })
      .select("_id")
      .lean();

    // 3. Tập hợp ID bao gồm CHÍNH NÓ và CÁC CON của nó
    const allRelevantIds = [targetType._id, ...childTypes.map((t) => t._id)];

    // 4. Tìm sách có bookTypeId nằm trong danh sách ID trên
    const books = await Book.find({
      bookTypeId: { $in: allRelevantIds },
      isDeleted: false, // Đảm bảo không lấy sách trong thùng rác
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("authorId", "firstName lastName")
      .populate("publisherId", "name")
      .populate("bookTypeId", "name")
      .lean();

    return res.status(200).json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi lấy sách theo slug loại: ${req.params.parentSlug}`,
      req.user?._id ?? null,
      { error: err.stack }
    );
  }
});

/**
 * @route   POST /api/books
 * @desc    Tạo mới sách
 */
router.post(
  "/",
  verifyToken,
  checkPermission("books", "create"),
  applyBookDiscount,
  async (req, res) => {
    try {
      const newBook = new Book(req.body);
      await newBook.save();
      res.status(201).json({ message: "Tạo sách thành công", data: newBook });
      await logService.info(
        `User ${req.user.username} tạo sách ${newBook._id}`,
        req.user._id,
        { title: newBook.title }
      );
    } catch (err) {
      res.status(400).json({ error: err.stack });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo sách`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PUT /api/books/:id
 * @desc    Cập nhật sách
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("books", "update"),
  applyBookDiscount,
  async (req, res) => {
    try {
      const updatedBook = await Book.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
      );
      if (!updatedBook)
        return res.status(404).json({ message: "Không tìm thấy sách" });
      res.json({ message: "Cập nhật thành công", data: updatedBook });
      await logService.info(
        `User ${req.user.username} cập nhật sách ${updatedBook._id}`,
        req.user._id,
        { changes: req.body }
      );
    } catch (err) {
      res.status(400).json({ error: err.stack });
      await logService.error(
        `Lỗi khi User ${req.user?.username} cập nhật sách ${req.params.id}`,
        req.user?._id,
        { error: err.message, changes: req.body }
      );
    }
  }
);

/**
 * @route   PATCH /api/books/restore/:id
 * @desc    Khôi phục sách đã xóa
 */
router.patch(
  "/restore/:id",
  verifyToken,
  checkPermission("books", "update"), // Coi như là một hành động update
  async (req, res) => {
    try {
      // Cần truyền isDeleted: true vào query update để middleware tìm thấy nó
      // Vì middleware mặc định đang ẩn nó đi
      const restoredBook = await Book.findOneAndUpdate(
        { _id: req.params.id, isDeleted: true },
        {
          isDeleted: false,
          deletedAt: null,
        },
        { new: true }
      );

      if (!restoredBook) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy sách trong thùng rác",
        });
      }

      res.json({
        success: true,
        message: "Khôi phục sách thành công",
        data: restoredBook,
      });

      await logService.info(
        `User ${req.user.username} khôi phục sách ${restoredBook._id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   DELETE /api/books/:id
 * @desc    Xóa mềm sách (Soft Delete)
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("books", "delete"),
  async (req, res) => {
    try {
      const deletedBook = await Book.findByIdAndUpdate(
        req.params.id,
        {
          isDeleted: true,
          deletedAt: new Date(),
        },
        { new: true } // Trả về document sau khi update (để log)
      );

      if (!deletedBook)
        return res.status(404).json({ message: "Không tìm thấy sách" });

      res.json({ message: "Xóa sách thành công (Soft Delete)" });

      await logService.info(
        `User ${req.user.username} xóa mềm sách ${deletedBook._id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ error: err.stack });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa sách ${req.params.id}`,
        req.user?._id,
        { error: err.stack }
      );
    }
  }
);

export default router;
