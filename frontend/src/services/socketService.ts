import { io, Socket } from "socket.io-client";

type NotificationCallback = (data: any) => void;

const SOCKET_URL = import.meta.env?.VITE_SOCKET_URL || "ws://localhost:5000";

class SocketService {
  private static instance: SocketService;
  private socket: Socket | null = null;
  private notificationCallback?: NotificationCallback;

  private constructor() {}

  public static getInstance(): SocketService {
    if (!SocketService.instance) {
      SocketService.instance = new SocketService();
    }
    return SocketService.instance;
  }

  public connect(userId: string): void {
    if (!this.socket) {
      console.log("🔌 Khởi tạo kết nối Socket tới:", SOCKET_URL);
      this.socket = io(SOCKET_URL, {
        transports: ["websocket"],
        autoConnect: false,
        // Thêm cấu hình này để tránh lỗi CORS khi deploy
        withCredentials: true,
      });
    }

    if (!this.socket.connected) {
      this.socket.connect();
    }

    this.socket.removeAllListeners("connect");
    this.socket.removeAllListeners("notification");
    this.socket.removeAllListeners("disconnect");

    this.socket.on("connect", () => {
      console.log("✅ Connected to server");
      this.socket?.emit("join_room", userId);
    });

    this.socket.on("notification", (data) => {
      console.log("📩 Received notification:", data);
      if (this.notificationCallback) {
        this.notificationCallback(data);
      }
    });

    this.socket.on("disconnect", () => {
      console.log("🔴 Disconnected from server");
    });
  }

  public joinRole(role: string): void {
    if (this.socket) {
      console.log("Requesting to join role room:", role);
      this.socket.emit("join_role_room", role);
    }
  }

  public onNotification(callback: NotificationCallback): void {
    this.notificationCallback = callback;
  }

  public offNotification(): void {
    this.notificationCallback = undefined;
  }

  public on(event: string, callback: (data: any) => void): void {
    this.socket?.on(event, callback);
  }

  public emit(event: string, data: any): void {
    this.socket?.emit(event, data);
  }

  public off(event: string): void {
    this.socket?.off(event);
  }

  public disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }

  public get isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  getSocket() {
    return this.socket;
  }
}

export default SocketService.getInstance();
