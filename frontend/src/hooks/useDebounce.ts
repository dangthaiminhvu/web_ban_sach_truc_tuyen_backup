import { useState, useEffect } from "react";

function useDebounce<T>(value: T, delay: number): T {
  // State và setter cho giá trị debounced
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(
    () => {
      // Cập nhật debouncedValue sau khoảng thời gian delay
      const handler = setTimeout(() => {
        setDebouncedValue(value);
      }, delay);

      // Hủy timeout nếu value thay đổi (người dùng gõ tiếp) hoặc unmount
      // Đây là mấu chốt để debounce hoạt động
      return () => {
        clearTimeout(handler);
      };
    },
    [value, delay] // Chỉ gọi lại effect nếu value hoặc delay thay đổi
  );

  return debouncedValue;
}

export default useDebounce;
