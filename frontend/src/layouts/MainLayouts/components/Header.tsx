import {
  AppBar,
  Toolbar,
  IconButton,
  Box,
  Button,
  Container,
  Grid,
  MenuItem,
  MenuList,
  Paper,
  Popper,
  ClickAwayListener,
  Grow,
  useTheme,
  Tooltip,
  Typography,
  Avatar,
  Badge,
} from "@mui/material";
import {
  Notifications,
  AccountCircle,
  ArrowDropDown,
  KeyboardArrowRight,
  ShoppingCartCheckoutOutlined,
  NotificationsActive,
  NotificationsNoneOutlined,
  DisabledByDefault,
} from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef, type JSX } from "react";
import Logo from "../../../components/common/Logo/Logo";
import SearchBar from "../../../components/common/SearchBar/SearchBar";
import { MenuIcon, ShieldIcon } from "lucide-react";
import { usePermissions } from "../../../hooks/usePermissions";
import {
  bookTypeService,
  type BookTypeTree,
} from "../../../services/bookTypeService";
import { useCart } from "../../../contexts/CartContext";

import { keyframes } from "@mui/material";
import { orderService } from "../../../services/orderService";
import { toast } from "react-toastify";
import { useSocket } from "../../../hooks/useSocket";
import { playNotificationSound } from "../../../utils/audioPlayer";
import socketService from "../../../services/socketService";

const ringShake = keyframes`
  0% { transform: rotate(0); }
  10% { transform: rotate(15deg); }
  20% { transform: rotate(-15deg); }
  30% { transform: rotate(10deg); }
  40% { transform: rotate(-10deg); }
  50% { transform: rotate(5deg); }
  60% { transform: rotate(-5deg); }
  100% { transform: rotate(0); }
`;

function buildPaths(
  nodes: BookTypeTree[],
  parentPath: string = ""
): BookTypeTree[] {
  return nodes.map((node) => ({
    ...node,
    path: parentPath ? `${parentPath}/${node.slug}` : `/${node.slug}`,
    children: node.children
      ? buildPaths(
          node.children,
          parentPath ? `${parentPath}/${node.slug}` : `/${node.slug}`
        )
      : [],
  }));
}

type MenuType =
  | "about"
  | "products"
  | "activities"
  | "reviews"
  | "news"
  | "coupons"
  | null;

interface NestedMenuItemProps {
  item: BookTypeTree;
  onClickClose: () => void;
  onClearTimer: () => void;
}

function NestedMenuItem({
  item,
  onClickClose,
  onClearTimer,
}: NestedMenuItemProps): JSX.Element {
  const [subAnchor, setSubAnchor] = useState<HTMLElement | null>(null);
  const hasChildren = item.children.length > 0;

  return (
    <MenuItem
      component={Link}
      to={`/products${item.path}`}
      onClick={onClickClose}
      onMouseEnter={(e) => {
        if (hasChildren) setSubAnchor(e.currentTarget);
      }}
      onMouseLeave={() => setSubAnchor(null)}
    >
      {item.name}
      {hasChildren && (
        <KeyboardArrowRight sx={{ ml: "auto", color: "inherit" }} />
      )}
      {subAnchor && (
        <SubMenu
          anchorEl={subAnchor}
          open={!!subAnchor}
          onClose={() => setSubAnchor(null)}
          items={item.children}
          onClickClose={onClickClose}
          onClearTimer={onClearTimer}
        />
      )}
    </MenuItem>
  );
}

interface SubMenuProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  items: BookTypeTree[];
  onClickClose: () => void;
  onClearTimer: () => void;
}

function SubMenu({
  anchorEl,
  open,
  onClose,
  items,
  onClickClose,
  onClearTimer,
}: SubMenuProps): JSX.Element | null {
  const theme = useTheme();

  if (!open) return null;

  return (
    <Popper
      open={open}
      anchorEl={anchorEl}
      placement="right-start"
      transition
      sx={{ zIndex: theme.zIndex.appBar + 1 }}
    >
      {({ TransitionProps }) => (
        <Grow {...TransitionProps}>
          <Paper
            onMouseEnter={onClearTimer}
            onMouseLeave={onClose}
            sx={{
              width: 210,
              minWidth: 210,
              maxWidth: 210,
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              borderRadius: 0,
              overflow: "hidden",
              border: "none",
              "& .MuiMenuItem-root": {
                color: "rgba(0,0,0,0.87)",
                width: "100%",
                justifyContent: "flex-start",
                borderRadius: 0,
                position: "relative",
                overflow: "hidden",
                paddingLeft: 2,
                paddingRight: 2,
                transition:
                  "background-size 300ms cubic-bezier(0.2,0.8,0.2,1), color 300ms cubic-bezier(0.2,0.8,0.2,1)",
                zIndex: 1,
                backgroundImage: `linear-gradient(${theme.palette.primary.main}, ${theme.palette.primary.main})`,
                backgroundRepeat: "no-repeat",
                backgroundSize: "100% 0%",
                backgroundPosition: "bottom",
                "&:hover": {
                  backgroundSize: "100% 100% !important",
                  "&, & *": {
                    color: "rgba(255,255,255,1) !important",
                  },
                  "& .MuiSvgIcon-root, & .MuiListItemIcon-root": {
                    color: "rgba(255,255,255,1) !important",
                    fill: "rgba(255,255,255,1) !important",
                  },
                },
                "& .MuiLink-root": {
                  color: "inherit",
                  textDecoration: "none",
                },
              },
            }}
          >
            <MenuList dense sx={{ width: "100%" }}>
              {items.map((child) => (
                <NestedMenuItem
                  key={child._id.toString()}
                  item={child}
                  onClickClose={onClickClose}
                  onClearTimer={onClearTimer}
                />
              ))}
            </MenuList>
          </Paper>
        </Grow>
      )}
    </Popper>
  );
}

export default function Header(): JSX.Element {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [menuType, setMenuType] = useState<MenuType>(null);

  const [productAnchorEl, setProductAnchorEl] = useState<HTMLElement | null>(
    null
  );
  const [isProductPinned, setIsProductPinned] = useState(false);

  const [buttonsVisible, setButtonsVisible] = useState<boolean[]>(
    new Array(7).fill(false)
  );
  const storedUser = localStorage.getItem("user");
  const [currentUser, setCurrentUser] = useState(
    storedUser ? JSON.parse(storedUser) : null
  );
  const [pendingCount, setPendingCount] = useState<number>(0);

  const [hasPendingOrder, setHasPendingOrder] = useState<boolean>(false);
  const [bookTypeTree, setBookTypeTree] = useState<BookTypeTree[]>([]);
  const { cartCount } = useCart();

  const { can } = usePermissions(currentUser);
  const socket = useSocket();
  const navigator = useNavigate();

  const [_isMenuPinned, setIsMenuPinned] = useState(false);

  const closeTimer = useRef<number | null>(null);

  // Giảm delay xuống mức tối thiểu để cảm giác mượt mà
  const QUICK_DELAY = 80;

  const handleOpenMenuHover = (
    event: React.MouseEvent<HTMLElement>,
    type: MenuType
  ) => {
    // Nếu đang ghim Sản phẩm, không cho phép các menu hover khác hiện lên
    if (isProductPinned) return;

    handleClearTimer();

    if (type === "products") {
      // Đóng menu hover chung ngay lập tức để ưu tiên Sản phẩm
      setAnchorEl(null);
      setMenuType(null);
      setProductAnchorEl(event.currentTarget);
    } else {
      // Đóng menu Sản phẩm ngay lập tức khi di chuyển sang mục khác
      setProductAnchorEl(null);
      setAnchorEl(event.currentTarget);
      setMenuType(type);
    }
  };

  const handleCloseMenuDelayed = (delay = QUICK_DELAY) => {
    if (isProductPinned) return;

    if (closeTimer.current) window.clearTimeout(closeTimer.current);

    closeTimer.current = window.setTimeout(() => {
      setProductAnchorEl(null);
      setAnchorEl(null);
      setMenuType(null);
      closeTimer.current = null;
    }, delay);
  };

  const handleToggleProductMenu = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    handleClearTimer();

    if (isProductPinned) {
      setIsProductPinned(false);
      setProductAnchorEl(null);
    } else {
      setIsProductPinned(true);
      setProductAnchorEl(event.currentTarget);
      // Khi ghim Sản phẩm, dọn dẹp tất cả các menu hover khác ngay lập tức
      setAnchorEl(null);
      setMenuType(null);
    }
  };

  const handleClearTimer = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  useEffect(() => {
    const handleStorageChange = () => {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const newUser = JSON.parse(userStr);
        // Chỉ cập nhật nếu user thực sự khác đi
        if (newUser._id !== currentUser?._id) {
          setCurrentUser(newUser);
        }
      } else {
        setCurrentUser(null);
      }
    };

    // Lắng nghe sự kiện storage (dành cho các tab khác nhau)
    window.addEventListener("storage", handleStorageChange);

    // Ngoài ra, vì React Router không làm mới trang,
    // ta nên kiểm tra lại user mỗi khi location thay đổi
    handleStorageChange();

    return () => window.removeEventListener("storage", handleStorageChange);
  }, [location.pathname]);

  const checkPendingOrders = async () => {
    // 1. Kiểm tra nếu chưa có currentUser thì không gọi API
    if (!currentUser || !currentUser.username) return 0;

    try {
      const res = await orderService.get(0, 1, {
        status: "PENDING",
        accountName: currentUser.username,
      });

      if (res.success) {
        setHasPendingOrder(res.totalCount > 0);
        setPendingCount(res.totalCount);
        return res.totalCount;
      }
    } catch (error) {
      console.error("Lỗi socket/order:", error);
    }
    return 0;
  };

  // Kích hoạt kiểm tra đơn hàng ngay khi người dùng vào trang
  useEffect(() => {
    if (currentUser) {
      checkPendingOrders();
    }
  }, [currentUser]); // Chạy lại nếu User thay đổi

  // Lắng nghe Real-time qua Socket và Thông báo hệ thống
  useEffect(() => {
    if (!socket) return;

    // 1. Hàm xử lý khi trạng thái đơn hàng thay đổi
    const handleUpdate = async (data: any) => {
      // Chỉ xử lý nếu đơn hàng thuộc về user hiện tại
      if (data.accountName === currentUser?.username) {
        // Cập nhật lại số lượng để Badge và hiệu ứng rung xuất hiện ngay
        await checkPendingOrders();

        if (data.status === "PENDING") {
          playNotificationSound();
          toast.error("Đơn hàng của bạn đang chờ thanh toán!", {
            position: "top-right",
            onClick: () => {
              navigator("/order");
            },
            icon: (
              <NotificationsActive sx={{ color: theme.palette.error.main }} />
            ),
          });
        }
      }
    };

    // 2. Đăng ký nhận thông báo chung
    const handleNotification = async (data: any) => {
      playNotificationSound();
      toast.info(data.message, {
        position: "top-right",
        autoClose: 5000,
        theme: "light",
        icon: <NotificationsActive sx={{ color: theme.palette.info.main }} />,
        onClick: () => {
          const targetPath = can("admin_panel", "read")
            ? "/admin/orders"
            : "/orders";
          navigator(targetPath);
        },
      });
      // Cập nhật lại badge khi có thông báo mới
      await checkPendingOrders();
    };

    // Đăng ký listener
    socket.on("order_status_updated", handleUpdate);
    socketService.onNotification(handleNotification);

    return () => {
      socket.off("order_status_updated", handleUpdate);
      if (typeof socketService.offNotification === "function") {
        socketService.offNotification();
      }
    };
    // QUAN TRỌNG: Phải có checkPendingOrders trong deps nếu nó dùng các biến bên ngoài
  }, [socket, currentUser, theme, can]);

  // Nhắc nhở định kỳ mỗi 5 phút (300,000 ms)
  useEffect(() => {
    let reminderInterval: number;
    if (hasPendingOrder) {
      reminderInterval = window.setInterval(() => {
        toast.info("Nhắc nhở: Bạn vẫn còn đơn hàng chưa hoàn tất thanh toán.", {
          position: "top-right",
        });
      }, 300000);
    }
    return () => clearInterval(reminderInterval);
  }, [hasPendingOrder]);

  useEffect(() => {
    bookTypeService
      .getTree()
      .then((res) => {
        console.log(res.data);
        if (res.success) {
          const treeWithPaths = buildPaths(res.data);
          setBookTypeTree(treeWithPaths);
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    const timers: number[] = [];
    for (let i = 0; i < 7; i++) {
      timers.push(
        window.setTimeout(() => {
          setButtonsVisible((prev) => {
            const copy = [...prev];
            copy[i] = true;
            return copy;
          });
        }, i * 60)
      );
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  const handleOpenMenu = (
    event: React.MouseEvent<HTMLElement>,
    type: MenuType
  ) => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setAnchorEl(event.currentTarget);
    setMenuType(type);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setMenuType(null);
    setIsMenuPinned(false);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
  };

  const getNavButtonSx = (isOpen: boolean) => ({
    color: isOpen ? `${theme.palette.primary.main} !important` : "white",
    position: "relative",
    borderRadius: 0,
    height: "100%",
    padding: "12px 20px",
    transition: "all 300ms ease",
    textTransform: "none",
    zIndex: 1,

    "&::before": {
      content: '""',
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      height: isOpen ? "100%" : "0%",
      bgcolor: "#fcfcfc",
      zIndex: -1,
      transition: "height 300ms cubic-bezier(0.2,0.8,0.2,1)",
    },

    // Hiệu ứng xoay cho icon Menu ở đầu
    "& .MuiButton-startIcon": {
      transition: "transform 0.4s ease-in-out",
      transform: isOpen ? "rotate(180deg)" : "rotate(-180deg)",
    },

    "& .MuiButton-label, & .MuiTypography-root, &": {
      zIndex: 2,
      display: "flex",
      alignItems: "center",
      gap: 1.5,
      color: isOpen ? `${theme.palette.primary.main} !important` : "inherit",
    },

    "&:hover": {
      backgroundColor: "transparent !important",
      color: `${theme.palette.primary.main} !important`,
      "&::before": { height: "100%" },
      "& *": {
        color: `${theme.palette.primary.main} !important`,
      },
    },
  });

  // Nút liên hệ dùng chung logic
  const navButtonSx = getNavButtonSx(false);

  return (
    <>
      <AppBar
        position="static"
        color="inherit"
        elevation={0}
        sx={{ bgcolor: "white", color: "black" }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ width: "100%" }}>
            <Grid
              container
              spacing={1}
              alignItems="center"
              sx={{ width: "100%" }}
            >
              {/* Logo (2 cột) */}
              <Grid
                size={2}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  "& :first-of-type": {
                    transition: "transform 0.3s ease-in-out",
                    cursor: "pointer",
                    "&:hover": {
                      transform: "scale(1.1)",
                    },
                  },
                }}
              >
                <Logo variant="dark" height={56} widthRatio={0.8} />
              </Grid>
              {/* Thanh tìm kiếm */}
              <Grid size={currentUser && can("admin_panel", "read") ? 7.5 : 8}>
                <SearchBar />
              </Grid>
              {/* Nút Admin / Manager (chỉ hiện khi có role) */}
              {currentUser && can("admin_panel", "read") && (
                <Grid
                  size={0.5}
                  sx={{ display: "flex", justifyContent: "center" }}
                >
                  <Tooltip title="Admin / Manager">
                    <IconButton
                      component={Link}
                      to="/admin"
                      sx={{ color: "primary.main" }}
                    >
                      <ShieldIcon fontSize="medium" />
                    </IconButton>
                  </Tooltip>
                </Grid>
              )}
              {/* 3 nút icon (Notifications, Cart, Account) */}

              {/* Nút thông báo */}
              <Grid
                size={0.5}
                sx={{ display: "flex", justifyContent: "center" }}
              >
                <IconButton color="inherit" component={Link} to="/orders">
                  <Badge
                    max={9}
                    badgeContent={pendingCount > 0 ? pendingCount : null}
                    variant={pendingCount > 0 ? "standard" : "dot"}
                    color="error"
                    invisible={!hasPendingOrder}
                    sx={{
                      "& .MuiBadge-badge": {
                        fontSize: "0.8rem",
                        height: 18,
                        minWidth: 18,
                        padding: "0 2px",
                        right: 2,
                        top: 2,
                      },
                    }}
                  >
                    {hasPendingOrder ? (
                      <Notifications
                        sx={{
                          animation: `${ringShake} 0.6s ease-in-out infinite`,
                          color: theme.palette.primary.main,
                        }}
                      />
                    ) : (
                      <NotificationsNoneOutlined
                        sx={{
                          animation: "none",
                          color: theme.palette.primary.main,
                        }}
                      />
                    )}
                  </Badge>
                </IconButton>
              </Grid>

              {/* Giỏ hàng: Badge nhỏ + Căn giữa */}
              <Grid
                size={0.5}
                sx={{ display: "flex", justifyContent: "center" }}
              >
                <IconButton
                  component={Link}
                  to="/cart"
                  sx={{ color: "primary.main" }}
                >
                  <Badge
                    max={9}
                    badgeContent={cartCount}
                    color="error"
                    sx={{
                      "& .MuiBadge-badge": {
                        fontSize: "0.8rem",
                        height: 18,
                        minWidth: 18,
                        padding: "0 2px",

                        right: "50%",
                        top: -2,
                        transform: "translate(50%, -50%)",

                        border: `1px solid ${theme.palette.background.paper}`,
                      },
                    }}
                  >
                    <ShoppingCartCheckoutOutlined />
                  </Badge>
                </IconButton>
              </Grid>

              {/* Account */}
              <Grid size={1} sx={{ display: "flex", justifyContent: "center" }}>
                <IconButton
                  color="inherit"
                  component={Link}
                  to="/account"
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.5,
                    padding: "4px 8px",
                    borderRadius: 0,
                  }}
                >
                  {currentUser ? (
                    <Avatar
                      src={currentUser.avatarUrl}
                      alt={currentUser.username}
                      sx={{
                        width: 28, // Tăng nhẹ kích thước để nhìn rõ vòng
                        height: 28,
                        fontSize: "0.8rem",
                        // TẠO VÒNG TRÒN Ở ĐÂY
                        border: `2px solid ${theme.palette.primary.main}`,
                        padding: "2px", // Tạo khoảng trống giữa vòng và ảnh (nếu muốn)
                        bgcolor: "transparent",
                      }}
                    >
                      {currentUser.username?.charAt(0).toUpperCase()}
                    </Avatar>
                  ) : (
                    <AccountCircle
                      sx={{
                        fontSize: 28,
                        color: theme.palette.primary.main,
                        // Nếu icon AccountCircle thì thường không cần border vì nó là icon đặc
                        // Nhưng nếu bạn muốn vòng bao quanh icon luôn:
                        border: `2px solid ${theme.palette.primary.main}`,
                        borderRadius: "50%",
                        p: "1px",
                      }}
                    />
                  )}

                  {currentUser && (
                    <Typography
                      variant="caption"
                      sx={{
                        fontSize: "0.65rem",
                        lineHeight: 1,
                        fontWeight: 600,
                        maxWidth: "80px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        color: theme.palette.primary.main,
                      }}
                    >
                      {currentUser.username}
                    </Typography>
                  )}
                </IconButton>
              </Grid>
            </Grid>
          </Toolbar>
        </Container>
      </AppBar>

      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          top: 0,
          zIndex: theme.zIndex.appBar,
          bgcolor: theme.palette.green[800],
        }}
      >
        {/* --- Thanh menu phụ --- */}
        <Box
          sx={{
            bgcolor: theme.palette.green[800],
            p: 0, // Bỏ padding y để nút chạm mép trên/dưới
            height: "48px", // Cố định chiều cao thanh menu
            display: "flex",
            alignItems: "stretch", // Ép các Button giãn hết chiều cao Box
            overflow: "visible",
          }}
        >
          <Container
            maxWidth="lg"
            sx={{
              display: "flex",
              justifyContent: "center",
              gap: 0, // Giảm gap hoặc để 1-2 để các mảng trắng sát nhau hơn
              height: "100%",
            }}
          >
            {/* --- Nút Sản phẩm --- */}
            <Box
              onMouseEnter={(e) => handleOpenMenuHover(e, "products")}
              onMouseLeave={() => handleCloseMenuDelayed()}
              sx={{
                ...getNavButtonSx(isProductPinned || Boolean(productAnchorEl)),
                display: "flex",
                alignItems: "center",
                minWidth: "200px",
                padding: 0,
                cursor: "pointer",
              }}
            >
              <Tooltip
                title={
                  isProductPinned
                    ? "Bỏ ghim menu"
                    : "Ghim danh mục sản phẩm (Các mục khác sẽ tạm ngưng mở rộng)"
                }
                arrow
                placement="top"
              >
                <Box
                  onClick={handleToggleProductMenu}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    pl: "20px",
                    pr: "10px",
                    height: "100%",
                    transition: "all 0.3s ease-in-out", // Transition cho cả màu và chuyển động

                    // LOGIC XOAY: Kiểm tra nếu đang mở dropdown hoặc đang ghim
                    "& .rotate-icon": {
                      transition: "transform 0.4s ease-in-out",
                      transform:
                        isProductPinned || Boolean(productAnchorEl)
                          ? "rotate(180deg)"
                          : "rotate(-180deg)",
                    },

                    "&:hover": {
                      backgroundColor: "rgba(0, 0, 0, 0.04)",
                      color: theme.palette.primary.main,
                    },
                  }}
                >
                  {/* Thêm một Box trung gian hoặc class để target icon dễ hơn */}
                  <Box className="rotate-icon" sx={{ display: "flex" }}>
                    {isProductPinned ? <DisabledByDefault /> : <MenuIcon />}
                  </Box>
                </Box>
              </Tooltip>

              <Box
                onClick={() => navigator("/products")}
                sx={{
                  flexGrow: 1,
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  px: "10px",
                }}
              >
                Sản phẩm <ArrowDropDown sx={{ ml: "auto" }} />
              </Box>
            </Box>

            {/* --- Popper RIÊNG cho Sản phẩm --- */}
            <Popper
              open={Boolean(productAnchorEl)}
              anchorEl={productAnchorEl}
              placement="bottom-start"
              transition
              sx={{ zIndex: 1500 }}
              popperOptions={{
                strategy: "fixed",
              }}
              modifiers={[
                {
                  name: "computeStyles",
                  options: {
                    gpuAcceleration: false, // Tắt để tránh giật hình khi cuộn
                  },
                },
              ]}
            >
              {({ TransitionProps }) => (
                <Grow {...TransitionProps}>
                  <Paper
                    onMouseEnter={handleClearTimer}
                    onMouseLeave={() => handleCloseMenuDelayed()}
                    sx={{
                      width: 230,
                      minWidth: 230,
                      maxWidth: 230,
                      boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                      borderRadius: 0,
                      mt: 0,
                      overflow: "hidden",
                      border: "none",
                      "& .MuiMenuItem-root": {
                        color: "rgba(0,0,0,0.87)",
                        width: "100%",
                        justifyContent: "flex-start",
                        borderRadius: 0,
                        position: "relative",
                        overflow: "hidden",
                        paddingLeft: 2,
                        paddingRight: 2,
                        transition:
                          "background-size 300ms cubic-bezier(0.2,0.8,0.2,1), color 300ms cubic-bezier(0.2,0.8,0.2,1)",
                        zIndex: 1,

                        // background gradient dùng làm "overlay" (bắt đầu từ dưới với height 0)
                        backgroundImage: `linear-gradient(${theme.palette.primary.main}, ${theme.palette.primary.main})`,
                        backgroundRepeat: "no-repeat",
                        backgroundSize: "100% 0%", // 0% chiều cao = chưa hiển thị
                        backgroundPosition: "bottom", // bắt đầu từ dưới

                        // đảm bảo các phần tử con sẽ kế thừa màu; không đặt z-index phức tạp
                        "& .MuiListItemText-root, & .MuiTypography-root, & a, & span, & .MuiListItemIcon-root, & .MuiSvgIcon-root":
                          {
                            color: "inherit",
                            WebkitTextFillColor: "inherit",
                            transition:
                              "color 300ms cubic-bezier(0.2,0.8,0.2,1) !important",
                            transitionDelay: "0ms",
                            opacity: 1,
                            visibility: "visible",
                            mixBlendMode: "normal",
                          },

                        // khi hover: phóng to background (từ dưới lên) và ép chữ/icon thành trắng
                        "&:hover": {
                          backgroundSize: "100% 100% !important", // overlay trồi lên đầy
                          // Ép màu cho chính MenuItem và MỌI phần tử con cùng lúc
                          "&, & *": {
                            color: "rgba(255,255,255,1) !important",
                            WebkitTextFillColor:
                              "rgba(255,255,255,1) !important",
                          },
                          // icon / svg
                          "& .MuiSvgIcon-root, & .MuiListItemIcon-root": {
                            color: "rgba(255,255,255,1) !important",
                            fill: "rgba(255,255,255,1) !important",
                          },
                        },

                        // giữ link không gạch chân
                        "& .MuiLink-root": {
                          color: "inherit",
                          textDecoration: "none",
                        },
                      },
                    }}
                  >
                    <ClickAwayListener
                      onClickAway={() => {
                        setIsProductPinned(false);
                        setProductAnchorEl(null);
                      }}
                    >
                      <MenuList dense>
                        {bookTypeTree.map((item) => (
                          <NestedMenuItem
                            key={item._id}
                            item={item}
                            onClickClose={() => {
                              setIsProductPinned(false);
                              setProductAnchorEl(null);
                            }}
                            onClearTimer={handleClearTimer}
                          />
                        ))}
                      </MenuList>
                    </ClickAwayListener>
                  </Paper>
                </Grow>
              )}
            </Popper>

            {/* Điểm sách */}
            <Grow in={buttonsVisible[1]} timeout={500}>
              <Button
                component={Link}
                to="/book-reviews"
                color="inherit"
                endIcon={<ArrowDropDown />}
                onClick={(e) => handleOpenMenu(e, "reviews")}
                onMouseEnter={(e) => handleOpenMenuHover(e, "reviews")}
                onMouseLeave={() => handleCloseMenuDelayed()}
                sx={getNavButtonSx(menuType === "reviews")}
              >
                Điểm sách
              </Button>
            </Grow>

            {/* Về chúng tôi */}
            <Grow in={buttonsVisible[2]} timeout={500}>
              <Button
                component={Link}
                to="/about"
                color="inherit"
                endIcon={<ArrowDropDown />}
                onClick={(e) => handleOpenMenu(e, "about")}
                onMouseEnter={(e) => handleOpenMenuHover(e, "about")}
                onMouseLeave={() => handleCloseMenuDelayed()}
                sx={getNavButtonSx(menuType === "about")}
              >
                Về chúng tôi
              </Button>
            </Grow>

            {/* Hoạt động */}
            <Grow in={buttonsVisible[3]} timeout={500}>
              <Button
                component={Link}
                to="/activities/internal"
                color="inherit"
                endIcon={<ArrowDropDown />}
                onClick={(e) => handleOpenMenu(e, "activities")}
                onMouseEnter={(e) => handleOpenMenuHover(e, "activities")}
                onMouseLeave={() => handleCloseMenuDelayed()}
                sx={getNavButtonSx(menuType === "activities")}
              >
                Hoạt động
              </Button>
            </Grow>

            {/* Tin tức */}
            <Grow in={buttonsVisible[4]} timeout={500}>
              <Button
                component={Link}
                to="/promotions"
                color="inherit"
                endIcon={<ArrowDropDown />}
                onClick={(e) => handleOpenMenu(e, "news")}
                onMouseEnter={(e) => handleOpenMenuHover(e, "news")}
                onMouseLeave={() => handleCloseMenuDelayed()}
                sx={getNavButtonSx(menuType === "news")}
              >
                Tin tức
              </Button>
            </Grow>

            {/* Mã giảm giá */}
            <Grow in={buttonsVisible[5]} timeout={500}>
              <Button
                component={Link}
                to="/coupons"
                color="inherit"
                endIcon={<ArrowDropDown />}
                onMouseEnter={(e) => handleOpenMenuHover(e, "coupons")}
                onMouseLeave={() => handleCloseMenuDelayed()}
                sx={getNavButtonSx(menuType === "coupons")}
              >
                Mã giảm giá
              </Button>
            </Grow>

            {/* Liên hệ */}
            <Grow in={buttonsVisible[6]} timeout={500}>
              <Button
                component={Link}
                to="/contact"
                color="inherit"
                sx={navButtonSx}
              >
                Liên hệ
              </Button>
            </Grow>
          </Container>
        </Box>

        {/* --- Dropdown menu --- */}
        <Popper
          open={Boolean(anchorEl)}
          anchorEl={anchorEl}
          role={undefined}
          placement="bottom-start"
          transition
          sx={{ zIndex: 1500 }}
        >
          {({ TransitionProps }) => (
            <Grow
              {...TransitionProps}
              style={{
                transformOrigin: "left top",
              }}
            >
              <Paper
                onMouseEnter={() => {
                  if (closeTimer.current) {
                    window.clearTimeout(closeTimer.current);
                    closeTimer.current = null;
                  }
                }}
                onMouseLeave={() => handleCloseMenuDelayed()}
                sx={{
                  width: 210,
                  minWidth: 210,
                  maxWidth: 210,
                  boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                  borderRadius: 0,
                  mt: 0,
                  overflow: "hidden",
                  border: "none",
                  "& .MuiMenuItem-root": {
                    color: "rgba(0,0,0,0.87)",
                    width: "100%",
                    justifyContent: "flex-start",
                    borderRadius: 0,
                    position: "relative",
                    overflow: "hidden",
                    paddingLeft: 2,
                    paddingRight: 2,
                    transition:
                      "background-size 300ms cubic-bezier(0.2,0.8,0.2,1), color 300ms cubic-bezier(0.2,0.8,0.2,1)",
                    zIndex: 1,

                    // background gradient dùng làm "overlay" (bắt đầu từ dưới với height 0)
                    backgroundImage: `linear-gradient(${theme.palette.primary.main}, ${theme.palette.primary.main})`,
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "100% 0%", // 0% chiều cao = chưa hiển thị
                    backgroundPosition: "bottom", // bắt đầu từ dưới

                    // đảm bảo các phần tử con sẽ kế thừa màu; không đặt z-index phức tạp
                    "& .MuiListItemText-root, & .MuiTypography-root, & a, & span, & .MuiListItemIcon-root, & .MuiSvgIcon-root":
                      {
                        color: "inherit",
                        WebkitTextFillColor: "inherit",
                        transition:
                          "color 300ms cubic-bezier(0.2,0.8,0.2,1) !important",
                        transitionDelay: "0ms",
                        opacity: 1,
                        visibility: "visible",
                        mixBlendMode: "normal",
                      },

                    // khi hover: phóng to background (từ dưới lên) và ép chữ/icon thành trắng
                    "&:hover": {
                      backgroundSize: "100% 100% !important", // overlay trồi lên đầy
                      // Ép màu cho chính MenuItem và MỌI phần tử con cùng lúc
                      "&, & *": {
                        color: "rgba(255,255,255,1) !important",
                        WebkitTextFillColor: "rgba(255,255,255,1) !important",
                      },
                      // icon / svg
                      "& .MuiSvgIcon-root, & .MuiListItemIcon-root": {
                        color: "rgba(255,255,255,1) !important",
                        fill: "rgba(255,255,255,1) !important",
                      },
                    },

                    // giữ link không gạch chân
                    "& .MuiLink-root": {
                      color: "inherit",
                      textDecoration: "none",
                    },
                  },
                }}
              >
                <ClickAwayListener onClickAway={handleCloseMenu}>
                  <MenuList dense sx={{ width: "100%" }}>
                    {menuType === "about" && [
                      <MenuItem
                        key="intro"
                        component={Link}
                        to="/about"
                        onClick={handleCloseMenu}
                      >
                        Giới thiệu
                      </MenuItem>,
                      <MenuItem
                        key="vision"
                        component={Link}
                        to="/vision"
                        onClick={handleCloseMenu}
                      >
                        Tầm nhìn
                      </MenuItem>,
                      <MenuItem
                        key="mission"
                        component={Link}
                        to="/mission"
                        onClick={handleCloseMenu}
                      >
                        Sứ mệnh
                      </MenuItem>,
                      <MenuItem
                        key="goals"
                        component={Link}
                        to="/goals"
                        onClick={handleCloseMenu}
                      >
                        Mục tiêu
                      </MenuItem>,
                      <MenuItem
                        key="distribution"
                        component={Link}
                        to="/distribution"
                        onClick={handleCloseMenu}
                      >
                        Hệ thống phân phối
                      </MenuItem>,
                    ]}

                    {menuType === "products" &&
                      bookTypeTree.map((item) => (
                        <NestedMenuItem
                          key={item._id.toString()}
                          item={item}
                          onClickClose={handleCloseMenu}
                          onClearTimer={handleClearTimer}
                        />
                      ))}

                    {menuType === "activities" && [
                      <MenuItem
                        key="internal"
                        component={Link}
                        to="/activities/internal"
                        onClick={handleCloseMenu}
                      >
                        Hoạt động nội bộ
                      </MenuItem>,
                      <MenuItem
                        key="other"
                        component={Link}
                        to="/activities/other"
                        onClick={handleCloseMenu}
                      >
                        Hoạt động khác
                      </MenuItem>,
                    ]}

                    {menuType === "reviews" && [
                      <MenuItem
                        key="book-reviews"
                        component={Link}
                        to="/book-reviews"
                        onClick={handleCloseMenu}
                      >
                        Review sách
                      </MenuItem>,
                      <MenuItem
                        key="author-corner"
                        component={Link}
                        to="/author-corner"
                        onClick={handleCloseMenu}
                      >
                        Góc tác giả
                      </MenuItem>,
                      <MenuItem
                        key="reader-corner"
                        component={Link}
                        to="/reader-corner"
                        onClick={handleCloseMenu}
                      >
                        Góc bạn đọc
                      </MenuItem>,
                    ]}

                    {menuType === "news" && [
                      <MenuItem
                        key="promotions"
                        component={Link}
                        to="/promotions"
                        onClick={handleCloseMenu}
                      >
                        Khuyến mãi
                      </MenuItem>,
                      <MenuItem
                        key="new-books"
                        component={Link}
                        to="/new-books"
                        onClick={handleCloseMenu}
                      >
                        Sách mới
                      </MenuItem>,
                      <MenuItem
                        key="events"
                        component={Link}
                        to="/events"
                        onClick={handleCloseMenu}
                      >
                        Sự kiện, cuộc thi
                      </MenuItem>,
                      <MenuItem
                        key="recruitment"
                        component={Link}
                        to="/recruitment"
                        onClick={handleCloseMenu}
                      >
                        Tuyển dụng
                      </MenuItem>,
                    ]}

                    {menuType === "coupons" && [
                      <MenuItem
                        key="platform-coupons"
                        component={Link}
                        to="/coupons/platform"
                        onClick={handleCloseMenu}
                      >
                        Vouchers sàn
                      </MenuItem>,
                      <MenuItem
                        key="my-coupons"
                        component={Link}
                        to="/coupons/my-coupons"
                        onClick={handleCloseMenu}
                      >
                        Vouchers của tôi
                      </MenuItem>,
                    ]}
                  </MenuList>
                </ClickAwayListener>
              </Paper>
            </Grow>
          )}
        </Popper>
      </AppBar>
    </>
  );
}
