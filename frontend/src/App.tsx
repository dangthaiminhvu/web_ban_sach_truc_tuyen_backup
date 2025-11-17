import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";
import ProtectedRoute from "./routes/ProtectedRoute.tsx";

// Layouts
import MainLayout from "./layouts/MainLayouts/MainLayout.tsx"; //Bố cục trang người dùng
import AdminLayout from "./layouts/AdminLayout/AdminLayout.tsx"; // Bố cục trang quản trị

// Pages
import SplashScreen from "./pages/SplashScreen/SplashScreen.tsx"; // Màn hình khởi động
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
import Notifications from "./pages/Notifications/Notifications.tsx"; // Thông báo
import AddedBooks from "./pages/AddedBooks/AddedBooks.tsx"; // Sách đã đăng bán
import Coupons from "./pages/Coupons/Coupons.tsx"; // Mã giảm giá
import SearchOrders from "./pages/SearchOrders/SearchOrders.tsx"; // Tra cứu đơn hàng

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
import Contests from "./pages/Contests/Contests.tsx"; // Cuộc thi

// Dashboard
import AdminDashboard from "./pages/admin/Dashboard/Dashboard.tsx"; // Tổng quan

// Quản lý tài khoản
import AdminUsers from "./pages/admin/Users/Users.tsx"; // Danh sách người dùng
import AdminUserDetail from "./pages/admin/Users/UserDetail.tsx"; // Chi tiết tài khoản

// Quản lý sách
import AdminBooks from "./pages/admin/Books/Books.tsx"; // Danh sách / thêm / sửa / xóa sách
import AdminBookTypes from "./pages/admin/Books/BookTypes.tsx"; // Quản lý thể loại
import AdminAuthors from "./pages/admin/Books/Authors.tsx"; // Quản lý tác giả
import AdminPublishers from "./pages/admin/Books/Publishers.tsx"; // Quản lý nhà xuất bản
import AdminReviews from "./pages/admin/Reviews/Reviews/Reviews.tsx"; // Quản lý đánh giá sản phẩm

// Quản lý bài viết
import AdminPosts from "./pages/admin/Posts/Posts/Posts.tsx"; // Danh sách bài viết
import AdminPostEditor from "./pages/admin/Posts/PostEditor/PostEditor.tsx"; // Tạo / sửa bài viết

// Quản lý banner
import AdminBanners from "./pages/admin/Banners/Banners.tsx"; // Quản lý banner

// Quản lý công ty
import AdminCompany from "./pages/admin/Company/Company/Company.tsx"; // Thông tin công ty
import AdminBranches from "./pages/admin/Company/Branch/Branch.tsx"; // Địa chỉ chi nhánh

// Quản lý phân phối
import AdminDistributor from "./pages/admin/Company/Distributor/Distributor.tsx"; // Địa chỉ phân phối

// Quản lý đơn hàng
import AdminOrders from "./pages/admin/Orders/Orders.tsx"; // Danh sách đơn hàng
import AdminOrderDetail from "./pages/admin/Orders/OrderDetail.tsx"; // Chi tiết đơn hàng

// Quản lý thanh toán & khuyến mãi
import AdminPayments from "./pages/admin/Payments/Payments.tsx"; // Giao dịch, nạp/rút tiền, hóa đơn
import AdminPromotions from "./pages/admin/Promotions/Promotions.tsx"; // Mã giảm giá, khuyến mãi, voucher

// Cài đặt hệ thống
import AdminPermissions from "./pages/admin/Settings/Permissions.tsx"; // Phân quyền quản trị

// Thống kê
import AdminReports from "./pages/admin/Reports/Reports.tsx"; // Báo cáo doanh thu, sản phẩm, người dùng

// Nhật ký hệ thống
import AdminLogs from "./pages/admin/Log/Log.tsx"; // Theo dõi hoạt động, đăng nhập

import NotFound from "./pages/NotFound/NotFound.tsx"; // Trang 404 - Không tìm thấy
import Forbidden from "./pages/Error/Forbidden.tsx"; // Trang 403 - Không có quyền thấy
import AddUser from "./pages/admin/Users/components/AddUserModal.tsx";

const App = () => {
  const [loading, setLoading] = useState(true);

  // Splash screen 2s
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <SplashScreen />;

  return (
    <BrowserRouter>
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
          <Route path="/products/:category" element={<ProductCategoryPage />} />
          <Route
            path="/products/:category/:subCategory"
            element={<ProductCategoryPage />}
          />

          {/* Account & User */}
          <Route path="/account" element={<Account />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/added-Books" element={<AddedBooks />} />
          <Route path="/coupons" element={<Coupons />} />
          <Route path="/search-orders" element={<SearchOrders />} />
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
          <Route path="/article/:id" element={<ArticleDetail />} />
          <Route path="/book-reviews" element={<BookReviews />} />
          {/* New Pages */}
          <Route path="/author-corner" element={<AuthorCorner />} />
          <Route path="/reader-corner" element={<ReaderCorner />} />
          <Route path="/vision" element={<Vision />} />
          <Route path="/mission" element={<Mission />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/distribution" element={<Distribution />} />
          <Route path="/internal-activities" element={<InternalActivities />} />
          <Route path="/other-activities" element={<OtherActivities />} />
          <Route path="/new-books" element={<NewBooks />} />
          <Route path="/contests" element={<Contests />} />
        </Route>

        {/* Admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute
              element={<AdminLayout />}
              allowedRoles={["MANAGER", "ADMIN"]}
            />
          }
        >
          {/* Trang tổng quan (cả MANAGER và ADMIN đều vào được) */}
          <Route index element={<AdminDashboard />} />

          {/* Quản lý tài khoản */}
          <Route
            path="users"
            element={
              <ProtectedRoute
                element={<AdminUsers />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />
          <Route
            path="users/:id"
            element={
              <ProtectedRoute
                element={<AdminUserDetail />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />
          <Route
            path="users/add"
            element={
              <ProtectedRoute
                element={
                  <AddUser
                    onClose={function (): void {
                      throw new Error("Function not implemented.");
                    }}
                  />
                }
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />

          {/* Quản lý sách */}
          <Route
            path="books"
            element={
              <ProtectedRoute
                element={<AdminBooks />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />
          <Route
            path="books/review"
            element={
              <ProtectedRoute
                element={<AdminReviews />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />
          <Route
            path="book-types"
            element={
              <ProtectedRoute
                element={<AdminBookTypes />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />
          <Route
            path="authors"
            element={
              <ProtectedRoute
                element={<AdminAuthors />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />
          <Route
            path="publishers"
            element={
              <ProtectedRoute
                element={<AdminPublishers />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />

          {/* Quản lý bài viết */}
          <Route
            path="posts"
            element={
              <ProtectedRoute
                element={<AdminPosts />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />
          <Route
            path="posts/new"
            element={
              <ProtectedRoute
                element={<AdminPostEditor />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />
          <Route
            path="posts/:id"
            element={
              <ProtectedRoute
                element={<AdminPostEditor />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />

          {/* Quản lý banner */}
          <Route
            path="banners"
            element={
              <ProtectedRoute
                element={<AdminBanners />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />

          {/* Quản lý công ty */}
          <Route
            path="company"
            element={
              <ProtectedRoute
                element={<AdminCompany />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />
          <Route
            path="branches"
            element={
              <ProtectedRoute
                element={<AdminBranches />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />

          {/* Quản lý phân phối */}
          <Route
            path="distributor"
            element={
              <ProtectedRoute
                element={<AdminDistributor />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />

          {/* Quản lý đơn hàng */}
          <Route
            path="orders"
            element={
              <ProtectedRoute
                element={<AdminOrders />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />
          <Route
            path="orders/:id"
            element={
              <ProtectedRoute
                element={<AdminOrderDetail />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />

          {/* Quản lý thanh toán & khuyến mãi */}
          <Route
            path="payments"
            element={
              <ProtectedRoute
                element={<AdminPayments />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />
          <Route
            path="promotions"
            element={
              <ProtectedRoute
                element={<AdminPromotions />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />

          {/* ⚙️ Cài đặt hệ thống — chỉ ADMIN được phép */}
          <Route
            path="permissions"
            element={
              <ProtectedRoute
                element={<AdminPermissions />}
                allowedRoles={["ADMIN"]}
              />
            }
          />

          {/* Thống kê */}
          <Route
            path="reports"
            element={
              <ProtectedRoute
                element={<AdminReports />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />

          {/* Nhật ký hệ thống */}
          <Route
            path="logs"
            element={
              <ProtectedRoute
                element={<AdminLogs />}
                allowedRoles={["MANAGER", "ADMIN"]}
              />
            }
          />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
        <Route path="/403" element={<Forbidden />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
