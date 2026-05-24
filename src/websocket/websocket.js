import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

/** Single shared STOMP client instance */
let stompClient = null;

/**
 * Connect to the community chat WebSocket.
 *
 * @param {string}   communityId       - The community to subscribe to
 * @param {Function} onMessageReceived - Called with a parsed ChatMessageResponse
 * @param {Function} [onConnected]     - Optional callback fired when STOMP session is ready
 */
export const connectWebSocket = (communityId, onMessageReceived, onConnected) => {

  // Tear down any existing connection before creating a new one
  // (prevents duplicate subscriptions if the component remounts)
  if (stompClient) {
    stompClient.deactivate();
    stompClient = null;
  }

  stompClient = new Client({

    // SockJS factory — called fresh on every (re)connect attempt
    webSocketFactory: () =>
      new SockJS("http://localhost:8080/ws-chat"),

    // Automatically try to reconnect after 5 s on unexpected disconnect
    reconnectDelay: 5000,

    // Silence STOMP frame noise in production; keep for debugging
    debug: (str) => {
      if (import.meta.env.DEV) console.log("[STOMP]", str);
    },

    onConnect: () => {
      console.log("✅ WebSocket connected");

      stompClient.subscribe(
        `/topic/community/${communityId}`,
        (frame) => {
          try {
            const body = JSON.parse(frame.body);
            console.log("📩 Received:", body);
            onMessageReceived(body);
          } catch (err) {
            console.error("Failed to parse WebSocket message", err);
          }
        }
      );

      if (onConnected) onConnected();
    },

    onDisconnect: () => {
      console.log("🔌 WebSocket disconnected");
    },

    onStompError: (frame) => {
      console.error("❌ STOMP error:", frame.headers?.message, frame.body);
    },

    onWebSocketError: (evt) => {
      console.error("❌ WebSocket transport error:", evt);
    },
  });

  stompClient.activate();
};

/**
 * Publish a new chat message.
 * The server will broadcast it back to all subscribers (including you),
 * so do NOT add the message to local state here — wait for the echo.
 *
 * @param {string} communityId
 * @param {string} content
 */
export const sendWebSocketMessage = (communityId, content) => {

  if (!stompClient?.connected) {
    console.error("❌ Cannot send — WebSocket not connected");
    return false;
  }

  stompClient.publish({
    destination: "/app/chat.sendMessage",
    body: JSON.stringify({ communityId, content }),
  });

  console.log("📤 Sent:", content);
  return true;
};

/**
 * Gracefully close the WebSocket connection.
 * Call this in useEffect cleanup or when leaving the chat screen.
 */
export const disconnectWebSocket = () => {
  if (stompClient) {
    stompClient.deactivate();
    stompClient = null;
    console.log("🔌 WebSocket disconnected");
  }
};