const checkVerified = (req, res, next) => {
  if (!req.user.isVerified) {
    return res.status(403).json({
      error: "Bạn cần xác minh email để sử dụng tính năng này.",
    });
  }
  next();
};

export default checkVerified; // Thêm dòng này
