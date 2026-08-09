import { useContext } from "react";
import { SocketContext } from "../context/SocketProvider.jsx";

// Lets any component grab the shared socket with one line:
// const socket = useSocket();
export function useSocket() {
  return useContext(SocketContext);
}
