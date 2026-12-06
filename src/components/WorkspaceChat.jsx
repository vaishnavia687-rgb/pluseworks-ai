
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import socket from "../socket";
import "./WorkspaceChat.css";

function WorkspaceChat({ workspaceId }) {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!workspaceId) return;

    let active = true;

    const fetchMessages = async () => {
      try {
        const response = await apiRequest(
          `/workspace-messages/${workspaceId}`
        );

        if (active) {
          setMessages(response.data || []);
        }
      } catch (error) {
        console.error("Message fetch error:", error.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    const joinWorkspace = () => {
      socket.emit("workspace:join", workspaceId, (response) => {
        if (!response?.success) {
          console.error("Workspace join failed:", response?.message);
        }
      });
    };

    const handleNewMessage = (newMessage) => {
      if (
        newMessage.workspace !== workspaceId &&
        newMessage.workspace?._id !== workspaceId
      ) {
        return;
      }

      setMessages((previous) => {
        if (previous.some((item) => item._id === newMessage._id)) {
          return previous;
        }

        return [...previous, newMessage];
      });
    };

    // Fetch messages and handle errors inside fetchMessages
    void fetchMessages();

    socket.on("workspace:message", handleNewMessage);
    socket.on("connect", joinWorkspace);

    if (socket.connected) {
      joinWorkspace();
    }

    return () => {
      active = false;
      socket.off("workspace:message", handleNewMessage);
      socket.off("connect", joinWorkspace);

      if (socket.connected) {
        socket.emit("workspace:leave", workspaceId);
      }
    };
  }, [workspaceId]);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim() || sending) return;

    try {
      setSending(true);

      const response = await apiRequest(
        `/workspace-messages/${workspaceId}`,
        {
          method: "POST",
          body: JSON.stringify({
            message: message.trim()
          })
        }
      );

      setMessages((previous) => {
        if (previous.some((item) => item._id === response.data._id)) {
          return previous;
        }

        return [...previous, response.data];
      });

      setMessage("");
    } catch (error) {
      alert(error.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="workspace-chat">
      <h2>Workspace Chat</h2>

      <div className="workspace-chat-messages">
        {loading ? (
          <p>Loading messages...</p>
        ) : messages.length === 0 ? (
          <p>No messages yet. Start a conversation!</p>
        ) : (
          messages.map((item) => (
            <div
              className="workspace-chat-message"
              key={item._id}
            >
              <strong>{item.sender?.name || "User"}</strong>

              <p>{item.message}</p>

              <small>
                {new Date(item.createdAt).toLocaleString()}
              </small>
            </div>
          ))
        )}
      </div>

      <form
        className="workspace-chat-form"
        onSubmit={sendMessage}
      >
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message..."
          maxLength={2000}
        />

        <button
          type="submit"
          disabled={sending || !message.trim()}
        >
          {sending ? "Sending..." : "Send"}
        </button>
      </form>
    </div>
  );
}

export default WorkspaceChat;
