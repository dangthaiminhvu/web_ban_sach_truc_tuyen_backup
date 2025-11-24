export default function applyBookDiscount(req, res, next) {
  try {
    let { price, oldPrice, discount } = req.body;

    // Nếu không có discount thì bỏ qua
    if (!discount || discount <= 0) {
      return next();
    }

    // Nếu có discount thì đảm bảo oldPrice được set = giá gốc
    if (!oldPrice) {
      req.body.oldPrice = price;
    }

    // Tính giá sau giảm
    const discountedPrice = req.body.oldPrice * (1 - discount / 100);

    // Cập nhật lại price
    req.body.price = Math.round(discountedPrice);

    next();
  } catch (err) {
    console.error("applyBookDiscount error:", err);
    next(err);
  }
}
