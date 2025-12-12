// hooks/useSocket.ts
import { useEffect, useState } from "react";
import socketService from "../services/socketService";

export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const user = localStorage.getItem("user") as any;

  useEffect(() => {
    const userId = user?._id;

    if (userId && !socketService.isConnected) {
      socketService.connect(userId);
      setIsConnected(true);
    }
    if (!userId) {
      socketService.disconnect();
    }
  }, [user]);

  return socketService.getSocket(); // hoặc return socketService nếu muốn gọi thêm
};
