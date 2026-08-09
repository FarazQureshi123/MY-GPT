import { createContext, useEffect, useState } from "react";
import { io } from "socket.io-client";

export const SocketContext = createContext(null);

// Same origin as the REST API, so the browser attaches the auth cookie
// during the socket handshake automatically.
const SOCKET_URL = "/";

function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Create one socket connection for the whole app.
    const newSocket = io(SOCKET_URL, {
      withCredentials: true,
      reconnection: true,
    });

    setSocket(newSocket);

    // Clean up the connection when the app unmounts.
    return () => {
      newSocket.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
}

export default SocketProvider;
