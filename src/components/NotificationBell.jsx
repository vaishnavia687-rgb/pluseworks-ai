
import { useEffect, useState } from "react";
import socket from "../socket";
import "./NotificationBell.css";
function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const handleNotification = (notification) => {
      setNotifications((previous) => [
        notification,
        ...previous
      ]);
    };

    socket.on("notification:new", handleNotification);

    return () => {
      socket.off("notification:new", handleNotification);
    };
  }, []);

  return (
    <div className="notification-container">
      <button
        className="notification-button"
        onClick={() => setShowNotifications((previous) => !previous)}
      >
        🔔 Notifications
        {notifications.length > 0 && (
          <span className="notification-count">
            {notifications.length}
          </span>
        )}
      </button>

      {showNotifications && (
        <div className="notification-dropdown">
          <h3>Notifications</h3>

          {notifications.length === 0 ? (
            <p>No new notifications.</p>
          ) : (
            notifications.map((item, index) => (
              <div
                className="notification-item"
                key={item.messageId || index}
              >
                <strong>
                  {item.sender?.name || "A workspace member"}
                </strong>

                <p>sent a new workspace message:</p>

                <p>{item.message}</p>

                <small>
                  {new Date(item.createdAt).toLocaleString()}
                </small>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
