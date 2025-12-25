import React, { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import DecayCard from "../DecayCard/DecayCard";
import ArrowButton from "../ArrowButton/ArrowButton";
import "./DecayCarousel.css";
import { Box } from "@mui/material";
import FloatingExpandButtons from "../FloatingExpandButtons/FloatingExpandButtons";

interface CarouselItem {
  image: string;
  title?: string;
}

interface DecayCarouselProps {
  items: CarouselItem[];
  onSlideChange?: (swiper: any) => void;
  onAddToCart?: () => void;
  onPreview?: () => void;
  onViewDetail?: () => void;
}

const DecayCarousel: React.FC<DecayCarouselProps> = ({
  items,
  onSlideChange,
  onAddToCart,
  onPreview,
  onViewDetail,
}) => {
  const swiperRef = useRef<any>(null);
  const [hovered, setHovered] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = (swiper: any) => {
    setCanScrollLeft(!swiper.isBeginning);
    setCanScrollRight(!swiper.isEnd);
    if (onSlideChange) onSlideChange(swiper);
  };

  return (
    <Box
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      sx={{ position: "relative", width: "100%", height: "auto" }}
    >
      <FloatingExpandButtons
        onPreview={onPreview}
        onViewDetail={onViewDetail}
        onAddToCart={onAddToCart}
      />

      <Swiper
        slidesPerView={"auto"}
        centeredSlides={true}
        spaceBetween={20}
        grabCursor={true}
        loop={false}
        modules={[Navigation]}
        breakpoints={{
          320: { slidesOffsetBefore: 0 }, // Mobile: không đẩy
          768: { slidesOffsetBefore: 100 }, // Tablet: đẩy nhẹ
          1024: { slidesOffsetBefore: 250 }, // Desktop: đẩy 250 như hiện tại
        }}
        navigation={{
          prevEl: ".swiper-prev",
          nextEl: ".swiper-next",
        }}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
          updateScrollState(swiper);
        }}
        onSlideChange={updateScrollState} // Đã có, sẽ call onSlideChange
        onResize={updateScrollState}
        className="mySwiper"
        style={{
          width: "100%",
          height: "100%",
        }}
      >
        {items.map((item, index) => (
          <SwiperSlide key={index}>
            <DecayCard image={item.image}>{item.title}</DecayCard>
          </SwiperSlide>
        ))}
      </Swiper>

      <Box
        className="swiper-prev"
        sx={{
          position: "absolute",
          top: "50%",
          left: 0,
          transform: hovered
            ? "translate(40px, -50%)"
            : "translate(12px, -50%)",
          opacity: hovered && canScrollLeft ? 1 : 0,
          transition: "all 0.4s ease",
          zIndex: 5,
          pointerEvents: canScrollLeft ? "auto" : "none",
        }}
      >
        <ArrowButton direction="left" />
      </Box>

      <Box
        className="swiper-next"
        sx={{
          position: "absolute",
          top: "50%",
          right: 0,
          transform: hovered
            ? "translate(-40px, -50%)"
            : "translate(-12px, -50%)",
          opacity: hovered && canScrollRight ? 1 : 0,
          transition: "all 0.4s ease",
          zIndex: 5,
          pointerEvents: canScrollRight ? "auto" : "none",
        }}
      >
        <ArrowButton direction="right" />
      </Box>
    </Box>
  );
};

export default DecayCarousel;
