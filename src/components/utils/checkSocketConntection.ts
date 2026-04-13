import { socket } from "../../socket";

export const ensureSocketConnected = () => {
  if (!socket.connected) {
    socket.connect();
  }
};