import { Paper, Box, Typography, styled } from "@mui/material";
import FlashOnIcon from "@mui/icons-material/FlashOn"; // Icon tia chớp
import { useEffect, useState } from "react";

// --- Styled Components ---
const BannerContainer = styled(Box)(({ theme }) => ({
  backgroundColor: "rgb(53, 135, 80)", // Màu xanh lá đậm
  color: "white",
  padding: theme.spacing(2, 3),
  borderRadius: "8px",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginTop: theme.spacing(4),
}));

const TitleBox = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1.5), // Khoảng cách giữa icon và chữ
}));

const TitleText = styled(Typography)(({ theme }) => ({
  fontWeight: "bold",
  fontSize: "1.5rem", // Cỡ chữ to
}));

const CountdownText = styled(Typography)(({ theme }) => ({
  fontWeight: "bold",
  fontSize: "2rem", // Cỡ chữ đồng hồ
  fontFamily: "monospace", // Dùng font monospace cho số
}));

// --- Logic đếm ngược ---
const getNextTargetTime = () => {
  const now = new Date();
  const target = new Date(now);
  const targetHour = Math.ceil(now.getHours() / 2) * 2;
  
  if (targetHour >= 24) {
     target.setDate(target.getDate() + 1);
     target.setHours(0, 0, 0, 0); 
  } else {
     target.setHours(targetHour, 0, 0, 0);
  }

  if (target.getTime() <= now.getTime()) {
      target.setHours(target.getHours() + 2);
  }
  return target.getTime();
};

// --- Component Chính ---
const FlashSaleBanner = () => {
  const [targetTime] = useState(getNextTargetTime());
  const [timeLeft, setTimeLeft] = useState({
    hours: "00",
    minutes: "00",
    seconds: "00",
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetTime - now;

      if (distance < 0) {
        clearInterval(timer);
        setTimeLeft({ hours: "00", minutes: "00", seconds: "00" });
      } else {
        const hours = Math.floor(distance / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        setTimeLeft({
          hours: String(hours).padStart(2, "0"),
          minutes: String(minutes).padStart(2, "0"),
          seconds: String(seconds).padStart(2, "0"),
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetTime]);

  return (
    <BannerContainer>
      <TitleBox>
        <FlashOnIcon sx={{ fontSize: "2.5rem" }} />
        <TitleText>FLASH SALE CHỚP NHOÁNG</TitleText>
      </TitleBox>
      <CountdownText>
        {timeLeft.hours} : {timeLeft.minutes} : {timeLeft.seconds}
      </CountdownText>
    </BannerContainer>
  );
};

export default FlashSaleBanner;