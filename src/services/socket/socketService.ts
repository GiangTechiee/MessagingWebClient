import io, { Socket } from "socket.io-client";
import { ChatEvent, MessageEvent } from "@/types/socket";

export class SocketService {
  private socket: Socket | null = null;
  private apiUrl: string;
  private activityTimeout: NodeJS.Timeout | null = null;
  private activityHandler: (() => void) | null = null; // Store reference
  private lastActivityTime: number = 0;
  private readonly ACTIVITY_THROTTLE = 2000; // Throttle activity events

  constructor(apiUrl: string = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001") {
    this.apiUrl = apiUrl;
  }

  connect(): void {
    const userData = sessionStorage.getItem("user");
    const userId = userData ? JSON.parse(userData).userId : null;

    if (this.socket || !userId) {
      console.warn("Cannot connect: Socket already exists or no userId found");
      return;
    }

    this.socket = io(this.apiUrl, {
      query: { userId },
      transports: ["websocket"],
      upgrade: true,
    });

    this.socket.on("connect", () => {
      //console.log("Socket connected:", this.socket?.id);
      this.startActivityTracking();
    });

    this.socket.on("disconnect", () => {
      //console.log("Socket disconnected");
      this.stopActivityTracking();
    });

    this.socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.stopActivityTracking();
      this.socket.disconnect();
      this.socket = null;
    }
  }

  private startActivityTracking(): void {
    const userData = sessionStorage.getItem("user");
    const userId = userData ? JSON.parse(userData).userId : null;
    if (!userId) return;

    const emitActivity = () => {
      const now = Date.now();
      
      // Throttle activity events để tránh spam
      if (now - this.lastActivityTime < this.ACTIVITY_THROTTLE) {
        return;
      }
      
      this.lastActivityTime = now;
      
      if (this.activityTimeout) {
        clearTimeout(this.activityTimeout);
      }
      
      this.socket?.emit("userActivity", { userId });
      
      // Tăng timeout lên 15 giây để phù hợp hơn với desktop users
      this.activityTimeout = setTimeout(() => {
        // Backend sẽ tự động hết hạn trạng thái
      }, 15000);
    };

    // Store reference để có thể remove sau này
    this.activityHandler = emitActivity;

    // Track nhiều loại events để phù hợp với cả desktop và mobile
    const events = [
      'click',           // Cả desktop và mobile
      'keydown',         // Desktop keyboard
      'scroll',          // Cả desktop và mobile
      'mousemove',       // Desktop mouse movement
      'touchstart',      // Mobile touch
      'touchmove',       // Mobile scroll/pan
      'focus',           // Window focus
      'pageshow'         // Page visibility
    ];

    events.forEach(event => {
      window.addEventListener(event, this.activityHandler!, { passive: true });
    });

    // Emit initial activity khi connect
    emitActivity();

    // Emit activity khi page become visible
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        emitActivity();
      }
    });
  }

  private stopActivityTracking(): void {
    if (this.activityTimeout) {
      clearTimeout(this.activityTimeout);
      this.activityTimeout = null;
    }

    if (this.activityHandler) {
      const events = [
        'click', 'keydown', 'scroll', 'mousemove', 
        'touchstart', 'touchmove', 'focus', 'pageshow'
      ];
      
      events.forEach(event => {
        window.removeEventListener(event, this.activityHandler!);
      });
      
      this.activityHandler = null;
    }
  }

  joinRoom(conversationId: string, callback?: (data: ChatEvent) => void): void {
    const userData = sessionStorage.getItem("user");
    const userId = userData ? JSON.parse(userData).userId : null;

    if (!this.socket || !userId) return;

    this.socket.emit("joinRoom", conversationId);
    this.socket.on("roomJoined", (data: { conversationId: string }) => {
      const event: ChatEvent = { type: "roomJoined", data };
      //console.log("Joined room:", data.conversationId);
      callback?.(event);
    });
  }

  onChatEvent(callback: (event: ChatEvent) => void): void {
    if (!this.socket) return;

    this.socket.on("typing", (data: { userId: string; isTyping: boolean }) => {
      callback({ type: "typing", data });
    });

    this.socket.on("userStatus", (data: { userId: string; isOnline: boolean; isActive: boolean }) => {
      callback({ type: "userStatus", data });
    });
  }

  onMessageEvent(callback: (event: MessageEvent) => void): void {
    if (!this.socket) return;

    this.socket.on("newMessage", (message: MessageEvent["newMessage"]) => {
      callback({ newMessage: message });
    });

    this.socket.on("messageUpdated", (message: MessageEvent["messageUpdated"]) => {
      callback({ messageUpdated: message });
    });
  }

  emitTyping(conversationId: string, isTyping: boolean): void {
    const userData = sessionStorage.getItem("user");
    const userId = userData ? JSON.parse(userData).userId : null;

    if (!this.socket || !userId) return;

    this.socket.emit("typing", {
      userId,
      conversationId,
      isTyping,
    });
  }

  // Thêm method để manually emit activity (useful for debugging)
  emitUserActivity(): void {
    const userData = sessionStorage.getItem("user");
    const userId = userData ? JSON.parse(userData).userId : null;
    
    if (this.socket && userId) {
      this.socket.emit("userActivity", { userId });
      //console.log("Manual activity emitted for user:", userId);
    }
  }

  isConnected(): boolean {
    return !!this.socket?.connected;
  }

  // Debug method
  getConnectionInfo(): { connected: boolean; userId: string | null; lastActivity: number } {
    const userData = sessionStorage.getItem("user");
    const userId = userData ? JSON.parse(userData).userId : null;
    
    return {
      connected: this.isConnected(),
      userId,
      lastActivity: this.lastActivityTime
    };
  }
}

export const socketService = new SocketService();