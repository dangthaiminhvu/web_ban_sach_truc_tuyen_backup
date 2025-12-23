import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Box,
  Tooltip,
  Zoom,
  Typography,
  Stack,
  Modal,
  Backdrop,
  Fade,
  keyframes,
} from "@mui/material";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { ShoppingCartCheckout, ContactSupport } from "@mui/icons-material";
import CircleHoverButton from "../../common/CircleHoverButton/CircleHoverButton";
import GlowingButton from "../../common/GlowingButton/GlowingButton";

// Ảnh QR
import qrZalo from "../../../assets/qrzalo.png";
import qrMessenger from "../../../assets/qr-messenger.png";

const pulseRing = keyframes`
  0% { transform: scale(0.8); opacity: 0.5; }
  100% { transform: scale(2); opacity: 0; }
`;

const HomeActions: React.FC = () => {
  const [scrolledPastTop, setScrolledPastTop] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const [qrModal, setQrModal] = useState<{
    open: boolean;
    image: string;
    name: string;
  }>({
    open: false,
    image: "",
    name: "",
  });

  const lastScrollY = useRef(0);
  const scrollOffsetRef = useRef(0);

  const handleScroll = () => {
    const currentY = window.scrollY;
    const delta = currentY - lastScrollY.current;
    scrollOffsetRef.current += delta > 0 ? -10 : 10;
    lastScrollY.current = currentY;
    setScrolledPastTop(currentY > 100);
  };

  useEffect(() => {
    const animate = () => {
      scrollOffsetRef.current *= 0.85;
      setScrollOffset(scrollOffsetRef.current);
      requestAnimationFrame(animate);
    };
    animate();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const DISTANCE = 85;

  const contactActions = [
    {
      id: "zalo",
      icon: (
        <Typography
          variant="caption"
          sx={{ fontWeight: "bold", color: "#0068FF" }}
        >
          Zalo
        </Typography>
      ),
      name: "Zalo",
      qr: qrZalo,
      type: "qr",
      translate: `translateX(-${DISTANCE}px) translateY(0px)`,
    },
    {
      id: "messenger",
      icon: (
        <Typography
          variant="caption"
          sx={{
            fontWeight: "bold",
            color: "#ff00fbff",
            transition: "color 0.3s",
          }}
        >
          Mess
        </Typography>
      ),
      name: "Messenger",
      qr: qrMessenger,
      type: "qr",
      translate: `translateX(-${DISTANCE}px) translateY(-${DISTANCE}px)`,
    },
    {
      id: "contact",
      icon: <ContactSupport sx={{ color: "success.main" }} />,
      name: "Liên hệ",
      to: "/contact",
      type: "link",
      translate: `translateX(0px) translateY(-${DISTANCE}px)`,
    },
  ];

  return (
    <Box
      sx={{
        position: "fixed",
        bottom: 50,
        right: 16,
        zIndex: 1300,
        transform: `translateY(${scrollOffset}px)`,
        transition: "transform 0.1s linear",
        pointerEvents: qrModal.open ? "none" : "auto",
        // VÙNG ĐỆM AN TOÀN
        "&::after": isOpen
          ? {
              content: '""',
              position: "absolute",
              top: -DISTANCE - 40,
              left: -DISTANCE - 40,
              right: -20,
              bottom: -20,
              zIndex: -1,
            }
          : {},
      }}
      onMouseLeave={() => setIsOpen(false)}
    >
      <Stack direction="column" alignItems="flex-end" spacing={2}>
        {/* Nút Scroll */}
        <CircleHoverButton
          size={40}
          onClick={() => {
            if (scrolledPastTop)
              window.scrollTo({ top: 0, behavior: "smooth" });
            else
              window.scrollTo({
                top: document.documentElement.scrollHeight,
                behavior: "smooth",
              });
          }}
          sx={{
            bgcolor: "background.paper",
            boxShadow: 2,
            transition: "all 0.3s ease",
            "&:hover": {
              transform: "scale(1.1)",
              bgcolor: "primary.main",
              "& svg": { color: "#fff" },
            },
          }}
        >
          {/* Dùng Box trung gian để ép trình duyệt render animation xoay */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "transform 0.4s cubic-bezier(0.68, -0.6, 0.32, 1.6)",
              transform: scrolledPastTop ? "rotate(0deg)" : "rotate(180deg)",
              willChange: "transform",
            }}
          >
            <KeyboardArrowUpIcon sx={{ fontSize: 24 }} />
          </Box>
        </CircleHoverButton>

        {/* Nút Giỏ hàng */}
        <Tooltip
          title="Giỏ hàng"
          placement="left"
          arrow
          TransitionComponent={Zoom}
        >
          <span style={{ display: "inline-block" }}>
            <CircleHoverButton
              component={Link}
              to="/cart"
              size={40}
              sx={{
                bgcolor: "background.paper",
                boxShadow: 2,
                position: "relative",
                overflow: "visible",
                // Đảm bảo có transition cho transform
                transition:
                  "transform 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275), background-color 0.3s ease !important",
                display: "flex !important",
                justifyContent: "center",
                alignItems: "center",

                "&:hover": {
                  // Ép thực hiện xoay và phóng to
                  transform: "scale(1.1) rotate(360deg) !important",
                  bgcolor: "primary.main",
                  "& svg": {
                    color: "#fff !important",
                    transition: "color 0.3s ease",
                  },

                  // Vòng pulse
                  "&::before": {
                    content: '""',
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    borderRadius: "50%",
                    border: "2px solid",
                    borderColor: "primary.main",
                    animation: `${pulseRing} 1s cubic-bezier(0.215, 0.61, 0.355, 1) infinite`,
                    pointerEvents: "none", // Tránh việc vòng này cản trở click
                  },
                },
              }}
            >
              <ShoppingCartCheckout sx={{ fontSize: 22 }} />
            </CircleHoverButton>
          </span>
        </Tooltip>

        <Box
          sx={{ height: isOpen ? DISTANCE : 0, transition: "height 0.4s ease" }}
        />

        <Box
          sx={{
            position: "relative",
            width: 56,
            height: 56,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {contactActions.map((action) => (
            <Box
              key={action.id}
              sx={{
                position: "absolute",
                right: 0,
                zIndex: 1,
                opacity: isOpen ? 1 : 0,
                visibility: isOpen ? "visible" : "hidden",
                transform: isOpen
                  ? action.translate
                  : "translateX(0) translateY(0) scale(0)",
                transition: "all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
                // XỬ LÝ XOAY CHO NÚT CON KHI BAY RA
                "&:hover": {
                  transform: `${action.translate} scale(1.1) rotate(360deg)`,
                  zIndex: 2,
                },
              }}
            >
              <Tooltip
                title={action.name}
                placement="top"
                arrow
                TransitionComponent={Zoom}
              >
                <Box sx={{ position: "relative" }}>
                  <CircleHoverButton
                    size={46}
                    onClick={() => {
                      if (action.type === "link")
                        window.location.href = action.to!;
                      if (action.type === "qr") {
                        setQrModal({
                          open: true,
                          image: action.qr!,
                          name: action.name,
                        });
                        setIsOpen(false); // THU HỒI MENU
                      }
                    }}
                    sx={{
                      bgcolor: "background.paper",
                      boxShadow: 3,
                      position: "relative",
                      overflow: "visible",
                      transition: "all 0.3s ease",
                      "&:hover": {
                        bgcolor: "success.main",
                        boxShadow: "0 0 12px rgba(76,175,80,0.5)",
                        "& svg, & span": { color: "#fff !important" },
                        "&::before": {
                          content: '""',
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                          borderRadius: "50%",
                          border: "2px solid",
                          borderColor: "success.main",
                          animation: `${pulseRing} 1s cubic-bezier(0.215, 0.61, 0.355, 1) infinite`,
                        },
                      },
                    }}
                  >
                    {action.icon}
                  </CircleHoverButton>
                </Box>
              </Tooltip>
            </Box>
          ))}

          <Box
            onMouseEnter={() => setIsOpen(true)}
            sx={{
              position: "absolute",
              right: 0,
              zIndex: 10,
              transition: "transform 0.3s ease",
              transform: isOpen ? "scale(0.7)" : "scale(1)",
              transformOrigin: "right center",
              cursor: "pointer",
            }}
          >
            <GlowingButton />
          </Box>
        </Box>
      </Stack>

      <Modal
        open={qrModal.open}
        onClose={() => setQrModal({ ...qrModal, open: false })}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{
          backdrop: {
            timeout: 500,
            sx: {
              backgroundColor: "rgba(0, 0, 0, 0.7)",
              pointerEvents: "auto",
            },
          },
        }}
        sx={{ pointerEvents: "auto" }}
      >
        <Fade in={qrModal.open}>
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 320,
              bgcolor: "background.paper",
              boxShadow: 24,
              p: 4,
              borderRadius: 1,
              textAlign: "center",
              outline: "none",
            }}
          >
            <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
              Mã QR {qrModal.name}
            </Typography>
            <Box
              component="img"
              src={qrModal.image}
              sx={{ width: "100%", borderRadius: 1, mb: 2 }}
            />
            <Typography variant="body2" color="text.secondary">
              Sử dụng ứng dụng để quét mã.
            </Typography>
          </Box>
        </Fade>
      </Modal>
    </Box>
  );
};

export default HomeActions;
