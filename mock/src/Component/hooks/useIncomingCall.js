import { useEffect, useRef, useCallback } from "react";

const WS_BASE = "ws://localhost:8089/ws/notify";

/**
 * useIncomingCall
 *
 * Connects to /ws/notify/{userId} and listens for INCOMING_CALL events.
 * Calls onCall({ from, message }) when teacher rings this student.
 * Uses localStorage "userId" set at login time.
 */
export default function useIncomingCall({ onCall }) {
  const userId = localStorage.getItem("userId");
  const wsRef = useRef(null);
  const reconnectRef = useRef(null);
  const onCallRef = useRef(onCall);

  // Keep onCallRef in sync without re-creating connect
  useEffect(() => { onCallRef.current = onCall; }, [onCall]);

  const connect = useCallback(() => {
    if (!userId) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    try {
      const ws = new WebSocket(`${WS_BASE}/${userId}`);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("Notify WS connected, userId=", userId);
        ws.send(JSON.stringify({ type: "PING" }));
      };

      ws.onmessage = (evt) => {
        try {
          const data = JSON.parse(evt.data);
          if (data.type === "INCOMING_CALL" && onCallRef.current) {
            onCallRef.current({ from: data.from, message: data.message });
          }
        } catch (e) {
          // ignore non-JSON
        }
      };

      ws.onclose = () => {
        console.log("Notify WS closed - reconnecting in 5s");
        reconnectRef.current = setTimeout(connect, 5000);
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch (e) {
      console.warn("Notify WS failed to connect", e);
    }
  }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectRef.current);
      wsRef.current?.close();
    };
  }, [connect]);
}
