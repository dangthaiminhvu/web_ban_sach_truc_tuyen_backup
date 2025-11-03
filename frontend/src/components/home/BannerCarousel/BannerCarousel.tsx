import React, { useRef, useState } from "react";
import { Box } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/navigation";
import "swiper/css/pagination";

import ArrowButton from "../../common/ArrowButton/ArrowButton.tsx";

interface BannerCarouselProps {
  images: string[];
}

const BannerCarousel: React.FC<BannerCarouselProps> = ({ images }) => {
  const prevRef = useRef<HTMLButtonElement | null>(null);
  const nextRef = useRef<HTMLButtonElement | null>(null);
  const [hovered, setHovered] = useState(false);

  return (
    <Box
      sx={{
        position: "relative",
        maxWidth: "100vw",
        maxHeight: "80vh",
        overflow: "hidden",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Swiper
        style={{ zIndex: 0 }}
        modules={[Autoplay, Navigation, Pagination]}
        spaceBetween={0}
        slidesPerView={1}
        autoplay={{
          delay: 4000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        loop={true}
        navigation={{
          prevEl: prevRef.current,
          nextEl: nextRef.current,
        }}
        pagination={{ clickable: true }}
        onBeforeInit={(swiper) => {
          // gán ref cho Swiper navigation
          // @ts-ignore
          swiper.params.navigation.prevEl = prevRef.current;
          // @ts-ignore
          swiper.params.navigation.nextEl = nextRef.current;
        }}
      >
        {images.map((src, idx) => (
          <SwiperSlide key={idx}>
            <Box
              component="img"
              src={src}
              alt={`Banner ${idx + 1}`}
              sx={{
                width: "100%",
                height: "auto",
                maxHeight: "60vh",
                objectFit: "contain",
                zIndex: 1,
              }}
            />
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Nút trái */}
      <Box
        ref={prevRef}
        sx={{
          position: "absolute",
          top: "50%",
          left: 0,
          transform: hovered
            ? "translate(20px, -50%)" // vào sâu hơn
            : "translate(-60px, -50%)", // ngoài banner khi không hover
          opacity: hovered ? 1 : 0,
          transition: "all 0.5s ease",
          zIndex: 10,
        }}
      >
        <ArrowButton direction="left" size={36} />
      </Box>

      {/* Nút phải */}
      <Box
        ref={nextRef}
        sx={{
          position: "absolute",
          top: "50%",
          right: 0,
          transform: hovered
            ? "translate(-20px, -50%)" // vào sâu hơn
            : "translate(60px, -50%)", // ngoài banner khi không hover
          opacity: hovered ? 1 : 0,
          transition: "all 0.5s ease",
          zIndex: 10,
        }}
      >
        <ArrowButton direction="right" size={36} />
      </Box>
    </Box>
  );
};

export default BannerCarousel;
