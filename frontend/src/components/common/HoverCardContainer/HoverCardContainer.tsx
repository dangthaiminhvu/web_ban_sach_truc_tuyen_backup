import React from "react";
import { Box } from "@mui/material";

/**
 * HoverCardContainer Component
 * ----------------------------
 * Wrapper tạo hiệu ứng "card nhấn xuống" cho bất kỳ nội dung nào được bọc bên trong:
 * - Foreground: lớp chính chứa nội dung, di chuyển xuống-trái khi hover.
 * - Background: lớp shadow nằm lệch so với foreground, tạo cảm giác nổi 3D.
 *
 * Props có thể truyền vào để tùy chỉnh:
 * - foregroundColor?: string
 *     Màu nền lớp foreground (mặc định: white)
 * - backgroundColor?: string
 *     Màu nền lớp shadow (mặc định: rgba(0,0,0,0.12))
 * - offsetX?: number
 *     Khoảng dịch chuyển sang trái của foreground khi hover & shadow lệch (mặc định: 5)
 * - offsetY?: number
 *     Khoảng dịch chuyển xuống của foreground khi hover & shadow lệch (mặc định: 5)
 * - hoverDuration?: string
 *     Thời gian animation khi hover (mặc định: 0.2s)
 * - hoverEasing?: string
 *     Easing function của animation khi hover (mặc định: ease)
 *
 * Lưu ý:
 * - Nếu không truyền props, component sẽ sử dụng các giá trị mặc định nêu trên.
 * - Có thể bọc bất kỳ ReactNode nào làm foreground, ví dụ: Card, Box, hình ảnh, văn bản...
 */

interface HoverCardContainerProps {
  children: React.ReactNode;
  foregroundColor?: string;
  backgroundColor?: string;
  offsetX?: number;
  offsetY?: number;
  hoverDuration?: string;
  hoverEasing?: string;
}

const HoverCardContainer: React.FC<HoverCardContainerProps> = ({
  children,
  foregroundColor = "white",
  backgroundColor = "rgba(0,0,0,0.12)",
  offsetX = 5,
  offsetY = 5,
  hoverDuration = "0.2s",
  hoverEasing = "ease",
}) => {
  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        cursor: "pointer",
        "&:hover .hover-foreground": {
          transform: `translate(-${offsetX}px, ${offsetY}px)`,
        },
      }}
    >
      {/* Background shadow card */}
      <Box
        className="hover-shadow"
        sx={{
          position: "absolute",
          top: `${offsetY}px`,
          left: `-${offsetX}px`,
          width: "100%",
          height: "100%",
          backgroundColor,
          zIndex: 0,
        }}
      />

      {/* Foreground real card */}
      <Box
        className="hover-foreground"
        sx={{
          position: "relative",
          zIndex: 1,
          backgroundColor: foregroundColor,
          borderRadius: 2,
          transform: "translate(0,0)",
          transition: `transform ${hoverDuration} ${hoverEasing}`,
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default HoverCardContainer;
