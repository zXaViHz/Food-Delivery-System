import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

const WS_URL = import.meta.env.VITE_WS_URL || "http://localhost:8080/ws";

class WebSocketService {
  client = null;
  connected = false;
  pendingSubscriptions = [];

  connect(onConnected, onError) {
    if (this.client?.active) {
      if (this.connected && onConnected) {
        onConnected();
      }
      return this.client;
    }

    this.client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        this.connected = true;
        this.pendingSubscriptions.forEach((subscribe) => subscribe());
        this.pendingSubscriptions = [];
        onConnected?.();
      },
      onStompError: (frame) => {
        onError?.(frame.headers?.message || "WebSocket STOMP error");
      },
      onWebSocketError: () => {
        onError?.("Cannot connect to realtime server");
      },
      onDisconnect: () => {
        this.connected = false;
      },
    });

    this.client.activate();
    return this.client;
  }

  subscribe(destination, onMessageReceived) {
    const subscribeNow = () => {
      return this.client.subscribe(destination, (message) => {
        const payload = message.body ? JSON.parse(message.body) : null;
        onMessageReceived(payload);
      });
    };

    if (this.client?.connected) {
      return subscribeNow();
    }

    let subscription = null;
    this.pendingSubscriptions.push(() => {
      subscription = subscribeNow();
    });

    return {
      unsubscribe: () => subscription?.unsubscribe(),
    };
  }

  subscribeToOrder(orderId, onMessageReceived) {
    return this.subscribe(`/topic/orders/${orderId}`, onMessageReceived);
  }

  subscribeToDeliveryPool(onMessageReceived) {
    return this.subscribe("/topic/delivery-pool", onMessageReceived);
  }

  disconnect() {
    this.pendingSubscriptions = [];

    if (this.client?.active) {
      this.client.deactivate();
    }

    this.connected = false;
    this.client = null;
  }
}

const websocketService = new WebSocketService();
export default websocketService;
