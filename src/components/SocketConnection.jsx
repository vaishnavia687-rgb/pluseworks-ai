
import { useEffect, useState } from "react";
import socket from "../socket";

function SocketConnection() {
  const [status, setStatus] = useState("Disconnected");

  useEffect(() => {
    const handleConnect = () => {
      setStatus("Connected");
      console.log("Socket connected:", socket.id);
    };

    const handleDisconnect = () => {
      setStatus("Disconnected");
    };

    const handleConnectError = (error) => {
      setStatus("Connection failed");
      console.error("Socket error:", error.message);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);

    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);

      // Don't disconnect the shared socket here.
    };
  }, []);
 
  return (
    <div>
      <h3>Live Workspace Connection</h3>
      <p>Status: {status}</p>
    </div>
  );
}
c
export default SocketConnection;
