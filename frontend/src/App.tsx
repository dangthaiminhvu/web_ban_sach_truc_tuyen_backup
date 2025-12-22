import { Routes, Route, useLocation } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute.tsx";
import MiniCartDrawer from "./components/common/MiniCartDrawer/MiniCartDrawer.tsx";

// Layouts
import MainLayout from "./layouts/MainLayouts/MainLayout.tsx"; //Bố cục trang người dùng
import AdminLayout from "./layouts/AdminLayout/AdminLayout.tsx"; // Bố cục trang quản trị

// Pages
import Home from "./pages/Home/Home.tsx"; // Trang chủ
import AllBooks from "./pages/AllBooks/AllBooks.tsx"; // Tất cả sách
import BookDetail from "./pages/BookDetail/BookDetail.tsx"; // Chi tiết sách
import Cart from "./pages/Cart/Cart.tsx"; // Giỏ hàng
import Checkout from "./pages/Checkout/Checkout.tsx"; // Thanh toán
import OrderDetail from "./pages/OrderDetail/OrderDetail.tsx"; // Chi tiết đơn hàng
import Orders from "./pages/Orders/Orders.tsx"; // Lịch sử đơn hàng

// Products
import AllProducts from "./pages/Products/AllProducts.tsx"; // Tất cả sản phẩm
import ProductCategoryPage from "./pages/Products/ProductCategoryPage.tsx"; // Trang danh mục con

// Auth
import Login from "./pages/auth/Login/Login.tsx"; // Đăng nhập
import Register from "./pages/auth/Register/Register.tsx"; // Đăng ký
import ForgotPassword from "./pages/auth/ForgotPassword/ForgotPassword.tsx"; // Quên mật khẩu

// Account & User
import Account from "./pages/Account/Account.tsx"; // Tài khoản người dùng
import AccountOrders from "./pages/Account/AccountOrders.tsx"; // Đơn hàng của tôi
import AddedBooks from "./pages/AddedBooks/AddedBooks.tsx"; // Sách đã đăng bán
import Coupons from "./pages/Coupons/Coupons.tsx"; // Mã sàn
import MyCoupons from "./pages/MyCoupons/MyCoupons.tsx"; // Mã của tôi

// Info & Policies
import Contact from "./pages/Contact/Contact.tsx"; // Liên hệ
import About from "./pages/About/About.tsx"; // Giới thiệu
import Terms from "./pages/Terms/Terms.tsx"; // Điều khoản sử dụng
import Privacy from "./pages/Privacy/Privacy.tsx"; // Chính sách bảo mật
import PaymentMethods from "./pages/PaymentMethods/PaymentMethods.tsx"; // Phương thức thanh toán
import ShippingMethods from "./pages/ShippingMethods/ShippingMethods.tsx"; // Phương thức vận chuyển
import ReturnPolicy from "./pages/ReturnPolicy/ReturnPolicy.tsx"; // Chính sách đổi trả
import PurchaseGuide from "./pages/PurchaseGuide/PurchaseGuide.tsx"; // Hướng dẫn mua hàng

// News & Reviews
import Events from "./pages/Events/Events.tsx"; // Sự kiện
import Promotions from "./pages/Promotions/Promotions.tsx"; // Khuyến mãi
import Recruitment from "./pages/Recruitment/Recruitment.tsx"; // Tuyển dụng
import ArticleDetail from "./pages/ArticleDetail/ArticleDetail.tsx"; // Chi tiết bài viết / tin tức
import BookReviews from "./pages/BookReviews/BookReviews.tsx"; // Trang điểm sách

// New Pages (Bổ sung thêm)
import AuthorCorner from "./pages/AuthorCorner/AuthorCorner.tsx"; // Góc tác giả
import ReaderCorner from "./pages/ReaderCorner/ReaderCorner.tsx"; // Góc bạn đọc
import Vision from "./pages/Vision/Vision.tsx"; // Tầm nhìn
import Mission from "./pages/Mission/Mission.tsx"; // Sứ mệnh
import Goals from "./pages/Goals/Goals.tsx"; // Mục tiêu
import Distribution from "./pages/Distribution/Distribution.tsx"; // Hệ thống phân phối
import InternalActivities from "./pages/InternalActivities/InternalActivities.tsx"; // Hoạt động nội bộ
import OtherActivities from "./pages/OtherActivities/OtherActivities.tsx"; // Hoạt động khác
import NewBooks from "./pages/NewBooks/NewBooks.tsx"; // Sách mới phát hành

// Dashboard
import AdminDashboard from "./pages/admin/Dashboard/Dashboard.tsx"; // Tổng quan

// Quản lý tài khoản
import AdminUsers from "./pages/admin/AdminUsers/AdminUsers.tsx"; // Danh sách người dùng

// Quản lý sách
import AdminBooks from "./pages/admin/AdminBooks/AdminBooks/AdminBooks.tsx"; // Danh sách / thêm / sửa / xóa sách
import AdminBookTypes from "./pages/admin/AdminBooks/AdminBookTypes/AdminBookTypes.tsx"; // Quản lý thể loại
import AdminAuthors from "./pages/admin/AdminBooks/AdminAuthors/AdminAuthors.tsx"; // Quản lý tác giả
import AdminPublishers from "./pages/admin/AdminBooks/AdminPublishers/AdminPublishers.tsx"; // Quản lý nhà xuất bản
import AdminReviews from "./pages/admin/AdminReviews/AdminReviews.tsx"; // Quản lý đánh giá sản phẩm
import AdminBookCovers from "./pages/admin/AdminBooks/AdminBookCovers/AdminBookCovers.tsx"; // Quản lý các loại bìa sách

import BookTrash from "./pages/admin/AdminBooks/components/BookTrash/BookTrash.tsx";

// Quản lý bài viết
import AdminPosts from "./pages/admin/AdminPosts/AdminPosts.tsx"; // Danh sách bài viết
import AdminPostEditor from "./pages/admin/AdminPosts/components/PostEditor/PostEditor.tsx"; // Tạo / sửa bài viết

// Quản lý banner
import AdminBanners from "./pages/admin/AdminBanners/AdminBanners.tsx"; // Quản lý banner

// Quản lý công ty
import AdminCompany from "./pages/admin/AdminCompanies/AdminCompanies/AdminCompanies.tsx"; // Thông tin công ty
import AdminBranches from "./pages/admin/AdminCompanies/AdminBranches/AdminBranches.tsx"; // Địa chỉ chi nhánh

// Quản lý phân phối
import AdminDistributor from "./pages/admin/AdminCompanies/AdminDistributors/AdminDistributors.tsx"; // Địa chỉ phân phối

// Quản lý đơn hàng
import AdminOrders from "./pages/admin/AdminOrders/AdminOrders.tsx"; // Danh sách đơn hàng
import AdminCarts from "./pages/admin/AdminCarts/AdminCarts.tsx"; // Danh sách hàng xem trước
import AdminShippingMethods from "./pages/admin/AdminShippingMethods/AdminShippingMethods.tsx"; //

// Quản lý thanh toán & khuyến mãi
import AdminPayments from "./pages/admin/Payments/Payments.tsx"; // Giao dịch, nạp/rút tiền, hóa đơn
import AdminVouchers from "./pages/admin/AdminVouchers/AdminVouchers.tsx"; // Quản lý voucher

// Cài đặt hệ thống
import AdminRoles from "./pages/admin/Settings/AdminRoles.tsx";

// Nhật ký hệ thống
import AdminLogs from "./pages/admin/Log/Log.tsx"; // Theo dõi hoạt động, đăng nhập

import NotFound from "./pages/NotFound/NotFound.tsx"; // Trang 404 - Không tìm thấy
import Forbidden from "./pages/Error/Forbidden.tsx"; // Trang 403 - Không có quyền thấy
import socketService from "./services/socketService.ts";
import { useEffect, useMemo } from "react";
import { usePermissions } from "./hooks/usePermissions.ts";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { playNotificationSound } from "./utils/audioPlayer.ts";
import { CartProvider } from "./contexts/CartContext.tsx";
import AuthorTrash from "./pages/admin/AdminBooks/components/AuthorTrash/AuthorTrash.tsx";
import BannerTrash from "./pages/admin/AdminBanners/components/BannerTrash/BannerTrash.tsx";
import BookCoverTrash from "./pages/admin/AdminBooks/components/BookCoverTrash/BookCoverTrash.tsx";
import BookTypeTrash from "./pages/admin/AdminBooks/components/BookTypeTrash/BookTypeTrash.tsx";
import PublisherTrash from "./pages/admin/AdminBooks/components/PublisherTrash/PublisherTrash.tsx";
import ReviewTrash from "./pages/admin/AdminReviews/components/ReviewTrash/ReviewTrash.tsx";
import PostTrash from "./pages/admin/AdminPosts/components/PostTrash/PostTrash.tsx";
import BranchTrash from "./pages/admin/AdminCompanies/components/BranchTrash/BranchTrash.tsx";
import CompanyTrash from "./pages/admin/AdminCompanies/components/CompanyTrash/CompanyTrash.tsx";
import DistributorTrash from "./pages/admin/AdminCompanies/components/DistributorTrash/DistributorTrash.tsx";
import OrderTrash from "./pages/admin/AdminOrders/components/OrderTrash/OrderTrash.tsx";
import UserTrash from "./pages/admin/AdminUsers/components/UserTrash/UserTrash.tsx";
import VoucherTrash from "./pages/admin/AdminVouchers/components/VoucherTrash/VoucherTrash.tsx";
import RoleTrash from "./pages/admin/Settings/components/RoleTrash/RoleTrash.tsx";
import UserEditor from "./pages/admin/AdminUsers/components/UserEditor/UserEditor.tsx";
import ShippingMethodTrash from "./pages/admin/AdminShippingMethods/components/ShippingMethodTrash/ShippingMethodTrash.tsx";
import { useSplash } from "./contexts/SplashContext.tsx";
import SplashScreen from "./pages/SplashScreen/SplashScreen.tsx";
import { Box } from "@mui/material";

const App = () => {
  // Lấy user từ localStorage
  const user = useMemo(() => {
    const userStr = localStorage.getItem("user");
    try {
      return userStr ? JSON.parse(userStr) : null;
    } catch (e) {
      return null;
    }
  }, []);

  const { can } = usePermissions(user);
  const { homeLoaded } = useSplash();
  const location = useLocation();

  const isHomePage = location.pathname === "/";
  const shouldShowSplash = isHomePage && !homeLoaded;

  useEffect(() => {
    if (user && user._id) {
      socketService.connect(user._id);

      // Logic join room giữ nguyên
      const isStaff = can("admin_panel", "read") || can("orders", "update");
      if (isStaff) {
        const roleName = user.role?.name;
        if (roleName) socketService.joinRole(roleName);
      }
    }

    // 2. Cập nhật phần nhận thông báo: Hiển thị Toast
    socketService.onNotification((data) => {
      playNotificationSound();
      // Hiển thị thông báo nổi lên góc màn hình
      // Có thể tùy chỉnh nội dung hiển thị dựa vào data.message
      toast.info(data.message, {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "light",
        onClick: () => {
          console.log("Người dùng đã bấm vào thông báo đơn:", data.orderId);
          window.location.href = "/admin/orders";
        },
      });
    });

    return () => {
      socketService.offNotification();
    };
  }, [user]);

  return (
    <>
      {shouldShowSplash && <SplashScreen />}

      <CartProvider>
        <MiniCartDrawer />
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
        <Box sx={{ display: shouldShowSplash ? "none" : "block" }}>
          <Routes>
            {/* Auth */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* Public pages wrapped in MainLayout */}
            <Route element={<MainLayout />}>
              {/* Home & Books */}
              <Route path="/" element={<Home />} />
              <Route path="/books" element={<AllBooks />} />
              <Route path="/books/:id" element={<BookDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order/:id" element={<OrderDetail />} />
              <Route path="/orders" element={<Orders />} />

              {/* Products */}
              <Route path="/products" element={<AllProducts />} />
              {/* <Route path="/products/:path*" element={<Products />} /> */}
              <Route
                path="/products/:category"
                element={<ProductCategoryPage />}
              />
              <Route
                path="/products/:category/:subCategory"
                element={<ProductCategoryPage />}
              />

              {/* Account & User */}
              <Route path="/account" element={<Account />} />
              <Route path="/account/orders" element={<AccountOrders />} />
              <Route path="/added-Books" element={<AddedBooks />} />
              <Route path="/coupons" element={<Coupons />} />
              <Route path="/coupons/platform" element={<Coupons />} />
              <Route path="/coupons/my-coupons" element={<MyCoupons />} />

              {/* Info & Policies */}
              <Route path="/contact" element={<Contact />} />
              <Route path="/about" element={<About />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/payment-methods" element={<PaymentMethods />} />
              <Route path="/shipping-methods" element={<ShippingMethods />} />
              <Route path="/return-policy" element={<ReturnPolicy />} />
              <Route path="/purchase-guide" element={<PurchaseGuide />} />

              {/* News & Reviews */}
              <Route path="/events" element={<Events />} />
              <Route path="/promotions" element={<Promotions />} />
              <Route path="/recruitment" element={<Recruitment />} />
              <Route path="/article/:slug" element={<ArticleDetail />} />
              <Route path="/book-reviews" element={<BookReviews />} />

              {/* New Pages */}
              <Route path="/author-corner" element={<AuthorCorner />} />
              <Route path="/reader-corner" element={<ReaderCorner />} />
              <Route path="/vision" element={<Vision />} />
              <Route path="/mission" element={<Mission />} />
              <Route path="/goals" element={<Goals />} />
              <Route path="/distribution" element={<Distribution />} />
              <Route
                path="/activities/internal"
                element={<InternalActivities />}
              />
              <Route path="/activities/other" element={<OtherActivities />} />
              <Route path="/new-books" element={<NewBooks />} />
            </Route>

            {/* Admin */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute
                  element={<AdminLayout />}
                  requirePermission={{
                    resource: "admin_panel",
                    action: "read",
                  }}
                />
              }
            >
              {/* Trang tổng quan (cả MANAGER và ADMIN đều vào được) */}
              <Route index element={<AdminDashboard />} />

              {/* Quản lý tài khoản */}
              <Route path="users" element={<AdminUsers />} />
              <Route path="users/trash" element={<UserTrash />} />
              <Route path="users/:id" element={<UserEditor />} />

              {/* Quản lý sách */}
              <Route path="books" element={<AdminBooks />} />
              <Route path="books/review" element={<AdminReviews />} />
              <Route path="book-types" element={<AdminBookTypes />} />
              <Route path="book-covers" element={<AdminBookCovers />} />
              <Route path="authors" element={<AdminAuthors />} />
              <Route path="publishers" element={<AdminPublishers />} />

              <Route path="books/trash" element={<BookTrash />} />
              <Route path="books/reviews/trash" element={<ReviewTrash />} />
              <Route path="book-types/trash" element={<BookTypeTrash />} />
              <Route path="book-covers/trash" element={<BookCoverTrash />} />
              <Route path="authors/trash" element={<AuthorTrash />} />
              <Route path="publishers/trash" element={<PublisherTrash />} />

              {/* Quản lý bài viết */}
              <Route path="posts" element={<AdminPosts />} />
              <Route path="posts/new" element={<AdminPostEditor />} />
              <Route path="posts/:id" element={<AdminPostEditor />} />
              <Route path="posts/trash" element={<PostTrash />} />

              {/* Quản lý banner */}
              <Route path="banners" element={<AdminBanners />} />
              <Route path="banners/trash" element={<BannerTrash />} />

              {/* Quản lý công ty */}
              <Route path="companies" element={<AdminCompany />} />
              <Route path="companies/trash" element={<CompanyTrash />} />
              <Route path="branches" element={<AdminBranches />} />
              <Route path="branches/trash" element={<BranchTrash />} />

              {/* Quản lý phân phối */}
              <Route path="distributors" element={<AdminDistributor />} />
              <Route path="distributors/trash" element={<DistributorTrash />} />

              {/* Quản lý đơn hàng */}
              <Route path="orders" element={<AdminOrders />} />
              <Route path="orders/trash" element={<OrderTrash />} />
              <Route path="carts" element={<AdminCarts />} />
              <Route
                path="shipping-methods"
                element={<AdminShippingMethods />}
              />
              <Route
                path="shipping-methods/trash"
                element={<ShippingMethodTrash />}
              />

              {/* Quản lý thanh toán & khuyến mãi */}
              <Route path="payments" element={<AdminPayments />} />
              <Route path="vouchers" element={<AdminVouchers />} />
              <Route path="vouchers/trash" element={<VoucherTrash />} />

              {/* Cài đặt hệ thống — chỉ ADMIN được phép */}
              <Route
                path="roles"
                element={
                  <ProtectedRoute
                    element={<AdminRoles />}
                    requirePermission={{
                      resource: "admin_panel",
                      action: "read",
                    }}
                  />
                }
              />
              <Route
                path="roles/trash"
                element={
                  <ProtectedRoute
                    element={<RoleTrash />}
                    requirePermission={{
                      resource: "admin_panel",
                      action: "read",
                    }}
                  />
                }
              />

              {/* Nhật ký hệ thống */}
              <Route path="logs" element={<AdminLogs />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
            <Route path="/403" element={<Forbidden />} />
          </Routes>
        </Box>
      </CartProvider>
    </>
  );
};

export default App;
