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
import { alpha } from "@mui/material/styles";
import {
  Notifications,
  AccountCircle,
  ArrowDropDown,
  KeyboardArrowRight,
  ShoppingCartCheckoutOutlined,
} from "@mui/icons-material";
import { Link } from "react-router-dom";
import { useState, useEffect, useRef, type JSX } from "react";
import Logo from "../../../components/common/Logo/Logo";
import SearchBar from "../../../components/common/SearchBar/SearchBar";
import { ShieldIcon } from "lucide-react";
import { authService } from "../../../services/authService";
import { usePermissions } from "../../../hooks/usePermissions";
import {
  bookTypeService,
  type BookTypeTree,
} from "../../../services/bookTypeService";
import { useCart } from "../../../contexts/CartContext";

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
              width: 200,
              minWidth: 200,
              maxWidth: 200,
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
  const [buttonsVisible, setButtonsVisible] = useState<boolean[]>(
    new Array(7).fill(false)
  );
  const storedUser = localStorage.getItem("user");
  const [currentUser, setCurrentUser] = useState(
    storedUser ? JSON.parse(storedUser) : null
  );
  const [bookTypeTree, setBookTypeTree] = useState<BookTypeTree[]>([]);
  const { cartCount } = useCart();

  const { can } = usePermissions(currentUser);

  useEffect(() => {
    authService
      .getMe()
      .then((data) => setCurrentUser(data))
      .catch(() => setCurrentUser(null));
  }, []);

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

  const closeTimer = useRef<number | null>(null);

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

  const handleOpenMenuHover = (
    event: React.MouseEvent<HTMLElement>,
    type: MenuType
  ) => {
    handleOpenMenu(event, type);
  };

  const handleCloseMenu = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setAnchorEl(null);
    setMenuType(null);
  };

  const handleCloseMenuDelayed = (delay = 200) => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
    }
    closeTimer.current = window.setTimeout(() => {
      setAnchorEl(null);
      setMenuType(null);
      closeTimer.current = null;
    }, delay);
  };

  const handleClearTimer = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  // New: reusable sx để tạo hiệu ứng hover "màu kéo từ dưới lên"
  const navButtonSx = {
    color: "white",
    position: "relative",
    overflow: "hidden",
    borderRadius: 0,
    // đảm bảo nội dung nút luôn trên overlay
    "& *": {
      position: "relative",
      zIndex: 1,
    },
    // overlay tăng dần từ đáy -> dùng height transition để chắc chắn xuất từ dưới lên
    "&::before": {
      content: '""',
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      height: "0%",
      bgcolor: alpha(theme.palette.primary.dark, 0.18),
      zIndex: 0,
      transition: "height 300ms cubic-bezier(0.2,0.8,0.2,1)",
      borderRadius: 0,
      pointerEvents: "none",
    },
    "&:hover::before": {
      height: "100%",
    },
    // giữ màu chữ trắng khi hover
    "&:hover": {
      color: "white",
      backgroundColor: "transparent", // đảm bảo không bị nền mặc định che
    },
  };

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
              <Grid size={2}>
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
                    <IconButton color="primary" component={Link} to="/admin">
                      <ShieldIcon fontSize="medium" />
                    </IconButton>
                  </Tooltip>
                </Grid>
              )}
              {/* 3 nút icon (Notifications, Cart, Account) */}
              <Grid
                size={0.5}
                sx={{ display: "flex", justifyContent: "center" }}
              >
                <IconButton color="inherit" component={Link} to="/orders">
                  <Notifications />
                </IconButton>
              </Grid>
              {/* Giỏ hàng: Badge nhỏ + Căn giữa */}
              <Grid
                size={0.5}
                sx={{ display: "flex", justifyContent: "center" }}
              >
                <IconButton color="inherit" component={Link} to="/cart">
                  <Badge
                    badgeContent={cartCount}
                    color="error"
                    // showZero={true} // Bỏ dòng này đi để nếu = 0 thì nó tự ẩn cho gọn
                    sx={{
                      "& .MuiBadge-badge": {
                        // 1. Chỉnh kích thước nhỏ lại
                        fontSize: "0.8rem", // Cỡ chữ bé
                        height: 18, // Chiều cao chấm đỏ
                        minWidth: 18, // Chiều rộng tối thiểu
                        padding: "0 2px", // Padding gọn lại

                        // 2. Căn giữa bên trên (như yêu cầu cũ)
                        right: "50%",
                        top: -2,
                        transform: "translate(50%, -50%)",

                        // 3. Viền trắng nhỏ xung quanh số cho nổi (tùy chọn)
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
                    borderRadius: 1,
                  }}
                >
                  {currentUser ? (
                    <Avatar
                      // SỬA LỖI: Đổi .avatar thành .avatarUrl (theo đúng dữ liệu bạn gửi)
                      src={currentUser.avatarUrl}
                      alt={currentUser.username}
                      sx={{ width: 24, height: 24, fontSize: "0.8rem" }}
                    >
                      {currentUser.username?.charAt(0).toUpperCase()}
                    </Avatar>
                  ) : (
                    <AccountCircle />
                  )}

                  {currentUser && (
                    <Typography
                      variant="caption"
                      sx={{
                        fontSize: "0.65rem",
                        lineHeight: 1,
                        fontWeight: 500,
                        maxWidth: "80px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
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
            py: 1,
            overflow: "visible",
          }}
        >
          <Container
            maxWidth="lg"
            sx={{
              display: "flex",
              justifyContent: "center",
              gap: 3,
            }}
          >
            {/* Sản phẩm */}
            <Grow in={buttonsVisible[0]} timeout={500}>
              <Button
                component={Link}
                to="/products"
                color="inherit"
                endIcon={<ArrowDropDown />}
                onMouseEnter={(e) => handleOpenMenuHover(e, "products")}
                onMouseLeave={() => handleCloseMenuDelayed()}
                sx={navButtonSx}
              >
                Sản phẩm
              </Button>
            </Grow>

            {/* Điểm sách */}
            <Grow in={buttonsVisible[1]} timeout={500}>
              <Button
                color="inherit"
                endIcon={<ArrowDropDown />}
                onClick={(e) => handleOpenMenu(e, "reviews")}
                onMouseEnter={(e) => handleOpenMenuHover(e, "reviews")}
                onMouseLeave={() => handleCloseMenuDelayed()}
                sx={navButtonSx}
              >
                Điểm sách
              </Button>
            </Grow>

            {/* Về chúng tôi */}
            <Grow in={buttonsVisible[2]} timeout={500}>
              <Button
                color="inherit"
                endIcon={<ArrowDropDown />}
                onClick={(e) => handleOpenMenu(e, "about")}
                onMouseEnter={(e) => handleOpenMenuHover(e, "about")}
                onMouseLeave={() => handleCloseMenuDelayed()}
                sx={navButtonSx}
              >
                Về chúng tôi
              </Button>
            </Grow>

            {/* Hoạt động */}
            <Grow in={buttonsVisible[3]} timeout={500}>
              <Button
                color="inherit"
                endIcon={<ArrowDropDown />}
                onClick={(e) => handleOpenMenu(e, "activities")}
                onMouseEnter={(e) => handleOpenMenuHover(e, "activities")}
                onMouseLeave={() => handleCloseMenuDelayed()}
                sx={navButtonSx}
              >
                Hoạt động
              </Button>
            </Grow>

            {/* Tin tức */}
            <Grow in={buttonsVisible[4]} timeout={500}>
              <Button
                color="inherit"
                endIcon={<ArrowDropDown />}
                onClick={(e) => handleOpenMenu(e, "news")}
                onMouseEnter={(e) => handleOpenMenuHover(e, "news")}
                onMouseLeave={() => handleCloseMenuDelayed()}
                sx={navButtonSx}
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
                sx={navButtonSx}
                onMouseEnter={(e) => handleOpenMenuHover(e, "coupons")}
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
                  width: 200,
                  minWidth: 200,
                  maxWidth: 200,
                  boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                  borderRadius: 0,
                  mt: 1,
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
