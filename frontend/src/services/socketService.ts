import { io, Socket } from "socket.io-client";

type NotificationCallback = (data: any) => void;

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
    // 1. Khởi tạo socket nếu chưa có
    if (!this.socket) {
      this.socket = io("ws://localhost:5000", {
        // URL backend của bạn
        transports: ["websocket"],
        autoConnect: false,
      });
    }

    // 2. Kết nối nếu chưa kết nối
    if (!this.socket.connected) {
      this.socket.connect();
    }

    // Việc này giúp tránh bị duplicate notification (nhận 2 lần)
    this.socket.removeAllListeners("connect");
    this.socket.removeAllListeners("notification");
    this.socket.removeAllListeners("disconnect");

    // 3. Gắn lại sự kiện (lúc này chắc chắn chỉ có 1 listener duy nhất)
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
