import tingSound from "../assets/sounds/ting.mp3";

export const playNotificationSound = () => {
  // Tạo đối tượng Audio trỏ đến file trong thư mục public
  const audio = new Audio(tingSound);

  audio.volume = 0.7;

  // Thử phát âm thanh
  audio.play().catch((error) => {
    // Bắt lỗi nếu trình duyệt chặn (do chưa tương tác)
    console.warn("Không thể phát âm thanh do chính sách trình duyệt:", error);
  });
};
