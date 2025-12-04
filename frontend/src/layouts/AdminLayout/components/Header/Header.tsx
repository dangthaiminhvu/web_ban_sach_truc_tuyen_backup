import React, { useRef, useState } from "react";
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  IconButton,
  Button,
  Popper,
} from "@mui/material";
import {
  LayoutDashboard,
  Users,
  Book,
  FileText,
  ShoppingCart,
  Wallet,
  BarChart3,
  Settings,
  FileArchive,
  Building2,
  Ticket,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import theme from "../../../../themes/theme";

interface HeaderProps {
  onToggleSidebar?: () => void;
}

const navButtonSx = {
  color: "rgba(0,0,0,0.87)",
  position: "relative",
  overflow: "hidden",
  borderRadius: 0,
  transition:
    "background-size 300ms cubic-bezier(0.2,0.8,0.2,1), color 300ms cubic-bezier(0.2,0.8,0.2,1)",
  backgroundImage: `linear-gradient(${theme.palette.primary.main}, ${theme.palette.primary.main})`,
  backgroundRepeat: "no-repeat",
  backgroundSize: "100% 0%",
  backgroundPosition: "bottom",
  "&:hover": {
    backgroundColor: "transparent",
    backgroundSize: "100% 100%",
    color: "rgba(255,255,255,1)",
    "& *": {
      color: "rgba(255,255,255,1) !important",
    },
  },
};

const menuItemHoverSx = {
  color: "rgba(0,0,0,0.87)",
  borderRadius: 0,
  transition:
    "background-size 300ms cubic-bezier(0.2,0.8,0.2,1), color 300ms cubic-bezier(0.2,0.8,0.2,1)",
  backgroundImage: `linear-gradient(${theme.palette.primary.main}, ${theme.palette.primary.main})`,
  backgroundRepeat: "no-repeat",
  backgroundSize: "100% 0%",
  backgroundPosition: "bottom",
  "&:hover": {
    backgroundSize: "100% 100%",
    "&, & *": {
      color: "rgba(255,255,255,1) !important",
    },
    "& .MuiSvgIcon-root": {
      color: "rgba(255,255,255,1) !important",
      fill: "rgba(255,255,255,1) !important",
    },
  },
};

const menuItems = [
  { label: "Tổng quan", icon: <LayoutDashboard size={18} />, path: "/admin" },

  { label: "Tài khoản", icon: <Users size={18} />, path: "/admin/users" },

  {
    label: "Sách",
    icon: <Book size={18} />,
    children: [
      { label: "Danh sách", path: "/admin/books" },
      { label: "Thể loại", path: "/admin/book-types" },
      { label: "Tác giả", path: "/admin/authors" },
      { label: "Nhà xuất bản", path: "/admin/publishers" },
      { label: "Loại bìa", path: "/admin/book-covers" },
      { label: "Đánh giá", path: "/admin/books/review" },
    ],
  },

  { label: "Bài viết", icon: <FileText size={18} />, path: "/admin/posts" },

  {
    label: "Banner",
    icon: <Ticket size={18} />,
    path: "/admin/banners",
  },

  {
    label: "Giao dịch",
    icon: <Wallet size={18} />,
    children: [
      { label: "Thanh toán", path: "/admin/payments" },
      { label: "Khuyến mãi", path: "/admin/promotions" },
    ],
  },

  {
    label: "Công ty",
    icon: <Building2 size={18} />,
    children: [
      { label: "Thông tin", path: "/admin/company" },
      { label: "Chi nhánh", path: "/admin/branches" },
      { label: "Nhà phân phối", path: "/admin/distributor" },
    ],
  },

  {
    label: "Đơn hàng",
    icon: <ShoppingCart size={18} />,
    children: [
      { label: "Đơn hàng", path: "/admin/orders" },
      { label: "Giỏ hàng", path: "/admin/carts" },
    ],
  },

  { label: "Thống kê", icon: <BarChart3 size={18} />, path: "/admin/reports" },

  {
    label: "Hệ thống",
    icon: <Settings size={18} />,
    children: [
      { label: "Phân quyền", path: "/admin/permissions" },
      { label: "Nhật ký", path: "/admin/logs" },
    ],
  },
];

const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const closeTimer = useRef<number | null>(null);

  const handleOpenMenu = (label: string, element: HTMLElement) => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpenMenu(label);
    setAnchorEl(element);
  };

  const handleCloseMenu = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpenMenu(null);
    setAnchorEl(null);
  };

  const handleCloseMenuDelayed = (delay = 50) => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
    }
    closeTimer.current = window.setTimeout(() => {
      setOpenMenu(null);
      setAnchorEl(null);
      closeTimer.current = null;
    }, delay);
  };

  const isActive = (path?: string, children?: any[]) => {
    if (path && location.pathname === path) return true;
    if (children?.some((c) => c.path === location.pathname)) return true;
    return false;
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        borderBottom: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        color: "text.primary",
        zIndex: 1100,
      }}
    >
      <Toolbar sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <IconButton
          onClick={() => navigate("/")}
          sx={{
            color: "text.primary",
            mr: 1, // khoảng cách với toggle sidebar
          }}
        >
          <ArrowLeft size={24} />
        </IconButton>

        {/* Toggle Sidebar */}
        {onToggleSidebar && (
          <IconButton onClick={onToggleSidebar}>
            <FileArchive size={22} />
          </IconButton>
        )}

        {/* Menu navigation */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {menuItems.map((item) => {
            const active = isActive(item.path, item.children);
            const isOpen = openMenu === item.label;

            return (
              <Box key={item.label}>
                {/* Nút chính */}
                <Button
                  onMouseEnter={(e) =>
                    item.children && handleOpenMenu(item.label, e.currentTarget)
                  }
                  onMouseLeave={() => item.children && handleCloseMenuDelayed()}
                  onClick={() => !item.children && navigate(item.path!)}
                  startIcon={item.icon}
                  endIcon={
                    item.children ? (
                      isOpen ? (
                        <ChevronUp size={14} />
                      ) : (
                        <ChevronDown size={14} />
                      )
                    ) : undefined
                  }
                  sx={{
                    ...navButtonSx,
                    fontWeight: active ? "bold" : "normal",
                    color: active ? "primary.main" : "rgba(0,0,0,0.87)",
                  }}
                >
                  {item.label}
                </Button>

                {/* Dropdown menu */}
                {item.children && anchorEl && (
                  <Popper
                    open={isOpen}
                    anchorEl={anchorEl}
                    placement="bottom-start"
                    onMouseEnter={() => {
                      if (closeTimer.current) {
                        clearTimeout(closeTimer.current);
                        closeTimer.current = null;
                      }
                    }}
                    onMouseLeave={() => handleCloseMenuDelayed()}
                    sx={{ zIndex: 1300 }}
                  >
                    <Box
                      sx={{
                        bgcolor: "background.paper",
                        borderRadius: 0,
                        maxWidth: 200,
                      }}
                    >
                      {item.children.map((child) => (
                        <Button
                          key={child.path}
                          fullWidth
                          onClick={() => {
                            navigate(child.path);
                            handleCloseMenu();
                          }}
                          sx={{
                            ...menuItemHoverSx,
                            justifyContent: "flex-start",
                            pl: 2,
                          }}
                        >
                          {child.label}
                        </Button>
                      ))}
                    </Box>
                  </Popper>
                )}
              </Box>
            );
          })}
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        {/* User info */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="body2">Admin</Typography>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              bgcolor: "primary.main",
              color: "white",
              fontSize: 14,
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            A
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
