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
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  Notifications,
  ShoppingCart,
  AccountCircle,
  ArrowDropDown,
  KeyboardArrowRight,
} from "@mui/icons-material";
import { Link } from "react-router-dom";
import { useState, useEffect, useRef, type JSX } from "react";
import Logo from "../../../components/common/Logo/Logo";
import SearchBar from "../../../components/common/SearchBar/SearchBar";
import { ShieldIcon } from "lucide-react";
import { authService } from "../../../services/authService";
import { usePermissions } from "../../../hooks/usePermissions";

type MenuType = "about" | "products" | "activities" | "reviews" | "news" | null;

const nestedItems: Record<string, { label: string; to: string }[]> = {
  skills: [
    { label: "Kỹ năng sống", to: "/products/skills/life" },
    { label: "Kỹ năng văn phòng công sở", to: "/products/skills/office" },
  ],
  business: [
    { label: "Marketing - Bán hàng", to: "/products/business/marketing" },
    { label: "Quản trị - Lãnh đạo", to: "/products/business/management" },
    { label: "Đầu tư tài chính", to: "/products/business/invest" },
  ],
  preschool: [
    { label: "Bé vào lớp 1", to: "/products/preschool/grade1" },
    { label: "Từ điển tranh", to: "/products/preschool/dictionary" },
    { label: "Thủ công", to: "/products/preschool/craft" },
    { label: "Tập tô", to: "/products/preschool/coloring" },
    { label: "Phát triển trí tuệ", to: "/products/preschool/intellect" },
  ],
  kids: [
    { label: "Truyện tranh màu", to: "/products/kids/comics" },
    { label: "Truyện chữ", to: "/products/kids/stories" },
    { label: "Kiến thức khoa học", to: "/products/kids/science" },
    { label: "Kỹ năng sống cho học sinh", to: "/products/kids/life" },
  ],
  parenting: [
    { label: "Sách dành cho mẹ bầu", to: "/products/parenting/pregnant" },
    { label: "Chăm sóc và giáo dục con", to: "/products/parenting/care" },
  ],
  literature: [
    { label: "Văn học nước ngoài", to: "/products/literature/foreign" },
    { label: "Văn học Việt Nam", to: "/products/literature/vietnam" },
  ],
  reference: [
    { label: "Sách tiểu học", to: "/products/reference/primary" },
    { label: "Sách trung học cơ sở", to: "/products/reference/middle" },
    { label: "Sách trung học phổ thông", to: "/products/reference/high" },
  ],
  notebook: [
    { label: "Phong cách sống", to: "/products/notebook/lifestyle" },
    { label: "Gia đình thân yêu", to: "/products/notebook/family" },
    { label: "Cung hoàng đạo", to: "/products/notebook/horoscope" },
    { label: "Combo notebook", to: "/products/notebook/combo" },
  ],
};

export default function Header(): JSX.Element {
  const theme = useTheme();
  const [nestedMenu, setNestedMenu] = useState<{
    items: { label: string; to: string }[];
    anchorEl: HTMLElement | null;
  } | null>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [menuType, setMenuType] = useState<MenuType>(null);
  const [buttonsVisible, setButtonsVisible] = useState<boolean[]>(
    new Array(7).fill(false)
  );
  const storedUser = localStorage.getItem("user");
  const [currentUser, setCurrentUser] = useState(
    storedUser ? JSON.parse(storedUser) : null
  );
  const { can } = usePermissions(currentUser);

  useEffect(() => {
    authService
      .getMe()
      .then((data) => setCurrentUser(data))
      .catch(() => setCurrentUser(null));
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

  console.log(currentUser);

  return (
    <AppBar
      position="static"
      color="inherit"
      elevation={0}
      sx={{
        borderBottom: "1px solid #ddd",
        bgcolor: "white",
        color: "black",
      }}
    >
      {/* --- Thanh trên cùng (logo, search, icons) --- */}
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
<<<<<<< HEAD
            <Grid
              size={
                currentUser &&
                ["ADMIN", "MANAGER"].includes(
                  typeof currentUser.role === "string" ? currentUser.role.toUpperCase() : ""
                )
                  ? 8
                  : 8.5
              }
            >
=======

            <Grid size={currentUser && can("admin_panel", "read") ? 8 : 8.5}>
>>>>>>> develop
              <SearchBar />
            </Grid>

            {/* Nút Admin / Manager (chỉ hiện khi có role) */}
<<<<<<< HEAD
            {currentUser &&
              ["ADMIN", "MANAGER"].includes(
                typeof currentUser.role === "string" ? currentUser.role.toUpperCase() : ""
              ) && (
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
=======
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
>>>>>>> develop

            {/* 3 nút icon (Notifications, Cart, Account) */}
            <Grid size={0.5} sx={{ display: "flex", justifyContent: "center" }}>
              <IconButton color="inherit" component={Link} to="/notifications">
                <Notifications />
              </IconButton>
            </Grid>

            <Grid size={0.5} sx={{ display: "flex", justifyContent: "center" }}>
              <IconButton color="inherit" component={Link} to="/cart">
                <ShoppingCart />
              </IconButton>
            </Grid>

            <Grid size={0.5} sx={{ display: "flex", justifyContent: "center" }}>
              <IconButton color="inherit" component={Link} to="/account">
                <AccountCircle />
              </IconButton>
            </Grid>
          </Grid>
        </Toolbar>
      </Container>

      {/* --- Thanh menu phụ --- */}
      <Box
        sx={{
          bgcolor: theme.palette.primary.main,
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

          {menuType === "news" && [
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
              Sự kiện
            </MenuItem>,
            <MenuItem
              key="contests"
              component={Link}
              to="/contests"
              onClick={handleCloseMenu}
            >
              Cuộc thi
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

          {/* Mã giảm giá */}
          <Grow in={buttonsVisible[5]} timeout={500}>
            <Button
              component={Link}
              to="/coupons"
              color="inherit"
              sx={navButtonSx}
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
      >
        {({ TransitionProps }) => (
          <Grow
            {...TransitionProps}
            style={{
              transformOrigin: "left top", // xuất hiện từ đáy thanh điều hướng xuống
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

                  {menuType === "products" && (
                    <Box sx={{ position: "relative" }}>
                      {Object.keys(nestedItems).map((key) => (
                        <MenuItem
                          key={key}
                          component={Link}
                          to={`/products/${key}`}
                          onClick={handleCloseMenu}
                          onMouseEnter={(e) =>
                            setNestedMenu({
                              items: nestedItems[key],
                              anchorEl: e.currentTarget,
                            })
                          }
                          onMouseLeave={() => setNestedMenu(null)}
                          sx={{
                            color: "rgba(0,0,0,0.87)",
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
                            },
                          }}
                        >
                          {key === "skills" && (
                            <>
                              Sách kỹ năng
                              <KeyboardArrowRight
                                sx={{ ml: "auto", color: "inherit" }}
                              />
                            </>
                          )}
                          {key === "business" && (
                            <>
                              Sách kinh doanh
                              <KeyboardArrowRight
                                sx={{ ml: "auto", color: "inherit" }}
                              />
                            </>
                          )}
                          {key === "preschool" && (
                            <>
                              Sách mầm non
                              <KeyboardArrowRight
                                sx={{ ml: "auto", color: "inherit" }}
                              />
                            </>
                          )}
                          {key === "kids" && (
                            <>
                              Sách thiếu nhi
                              <KeyboardArrowRight
                                sx={{ ml: "auto", color: "inherit" }}
                              />
                            </>
                          )}
                          {key === "parenting" && (
                            <>
                              Sách nuôi dạy con
                              <KeyboardArrowRight
                                sx={{ ml: "auto", color: "inherit" }}
                              />
                            </>
                          )}
                          {key === "literature" && (
                            <>
                              Sách văn học
                              <KeyboardArrowRight
                                sx={{ ml: "auto", color: "inherit" }}
                              />
                            </>
                          )}
                          {key === "reference" && (
                            <>
                              Sách tham khảo
                              <KeyboardArrowRight
                                sx={{ ml: "auto", color: "inherit" }}
                              />
                            </>
                          )}
                          {key === "notebook" && (
                            <>
                              Notebook
                              <KeyboardArrowRight
                                sx={{ ml: "auto", color: "inherit" }}
                              />
                            </>
                          )}
                        </MenuItem>
                      ))}

                      {nestedMenu?.anchorEl && (
                        <Popper
                          open
                          anchorEl={nestedMenu.anchorEl}
                          placement="right-start"
                          onMouseEnter={() => setNestedMenu(nestedMenu)}
                          onMouseLeave={() => setNestedMenu(null)}
                          sx={{ zIndex: theme.zIndex.appBar + 1 }}
                        >
                          <Paper
                            elevation={3}
                            sx={{
                              width: 200,
                              borderRadius: 0,
                              "& .MuiMenuItem-root": {
                                color: "rgba(0,0,0,0.87)",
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
                                },
                              },
                            }}
                          >
                            <MenuList dense>
                              {nestedMenu.items.map((item) => (
                                <MenuItem
                                  key={item.to}
                                  component={Link}
                                  to={item.to}
                                  onClick={handleCloseMenu}
                                >
                                  {item.label}
                                </MenuItem>
                              ))}
                            </MenuList>
                          </Paper>
                        </Popper>
                      )}
                    </Box>
                  )}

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
                      Sách mới
                    </MenuItem>,
                    <MenuItem
                      key="events"
                      component={Link}
                      to="/events"
                      onClick={handleCloseMenu}
                    >
                      Sự kiện
                    </MenuItem>,
                    <MenuItem
                      /* TODO: thêm route cuộc thi */ onClick={handleCloseMenu}
                    >
                      Cuộc thi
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
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Grow>
        )}
      </Popper>
    </AppBar>
  );
}
