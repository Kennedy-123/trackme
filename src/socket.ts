import { io } from "socket.io-client";

const URL = `${import.meta.env.VITE_API_URL}`;

export const socket = io(URL, {
  autoConnect: false, // this means you'll need to manually call socket.connect() somewhere in your app when you're ready to establish the connection
});
