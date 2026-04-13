import { useRef } from "react";
import { socket } from "../socket";
import { toast } from "react-hot-toast";
import { type JoinSessionResponse } from "../types/joinSession";

export const useTracking = () => {
  const watchIdRef = useRef<number | null>(null);

  const ensureConnected = () => {
    if (!socket.connected) {
      socket.connect();
    }
  };

  const startTracking = (
    sessionId: string,
    role: "sender" | "viewer",
    onSuccess?: () => void,
  ) => {
    ensureConnected();

    socket.emit(
      "join-session",
      { sessionId },
      (response: JoinSessionResponse) => {
        if (!response.success) {
          toast.error(response.message || "Failed to join tracking session");
          return;
        }

        toast.success("Connected to tracking session");
        if (role === "sender") {
          setTimeout(() => {
            startSendingLocation(sessionId);
          }, 2000);
        }
        onSuccess?.();
      },
    );
  };

  const startSendingLocation = (sessionId: string) => {
    // send first location
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        socket.emit("send-location", {
          sessionId,
          lat: latitude,
          lng: longitude,
        });
      },
      (error) => {
        toast.error(error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 10000, // 🔥 KEY FIX (use cached location)
      },
    );

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    // continuous tracking
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        socket.emit("send-location", {
          sessionId,
          lat: latitude,
          lng: longitude,
        });
      },
      (error) => {
        toast.error(error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 5000,
      },
    );
  };

  const stopTracking = (sessionId: string) => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    // 🔥 notify others BEFORE disconnecting
    socket.emit(
      "stop-sharing",
      { sessionId },
      (response: { success: boolean; message?: string }) => {
        if (!response.success) {
          toast.error(response.message || "Failed to stop sharing location");
          return;
        }
        socket.disconnect();
        localStorage.removeItem("watchIdRef");
        localStorage.removeItem("trackingData");

        toast.success("Location sharing stopped.");
      },
    );
  };

  return {
    startTracking,
    stopTracking,
  };
};
