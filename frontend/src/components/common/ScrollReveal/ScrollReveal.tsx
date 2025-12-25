import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

const ScrollReveal = ({ children }: Props) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }} // Bắt đầu: mờ và thấp xuống 30px
      whileInView={{ opacity: 1, y: 0 }} // Khi thấy: hiện rõ và về vị trí cũ
      viewport={{ once: true, margin: "-50px" }} // Chỉ chạy 1 lần, kích hoạt khi cách mép màn hình 50px
      transition={{ duration: 0.6, ease: "easeOut" }} // Thời gian lướt 0.6s
    >
      {children}
    </motion.div>
  );
};

export default ScrollReveal;
