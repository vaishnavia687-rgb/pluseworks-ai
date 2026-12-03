
import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { apiRequest } from "../services/api";
import "./AIChat.css";

function AIChat() {
  const [messages, setMessages] = useState([]);
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load previous conversations
  useEffect(() => {
    loadChats();
  }, []);

  async function loadChats() {
    try {
      const response = await apiRequest("/chats");
      setChats(response.data || []);
    } catch (err) {
      setError(err.message || "Unable to load chat history");
    }
  }

  // Create new conversation
  async function createNewChat() {
    try {
      const response = await apiRequest("/chats", {
        method: "POST"
      });

      const newChat = response.data;

      setCurrentChatId(newChat._id);
      setMessages([]);
      setError("");

      await loadChats();
    } catch (err) {
      setError(err.message || "Unable to create chat");
    }
  }

  // Open previous conversation
  async function openChat(chatId) {
    try {
      const response = await apiRequest(`/chats/${chatId}`);

      setCurrentChatId(chatId);
      setMessages(response.data.messages || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to open chat");
    }
  }

  // Save individual message
  async function saveMessage(chatId, role, content) {
    await apiRequest(`/chats/${chatId}/messages`, {
      method: "POST",
      body: JSON.stringify({ role, content })
    });
  }

  // Send message to AI
  async function handleSend(e) {
    e.preventDefault();

    const message = input.trim();

    if (!message || loading) return;

    setLoading(true);
    setInput("");
    setError("");

    try {
      // Create conversation if one is not selected
      let chatId = currentChatId;

      if (!chatId) {
        const response = await apiRequest("/chats", {
          method: "POST"
        });

        chatId = response.data._id;
        setCurrentChatId(chatId);
      }

      const userMessage = {
        role: "user",
        content: message
      };

      const updatedMessages = [
        ...messages,
        userMessage
      ];

      setMessages(updatedMessages);

      // Save user message
      await saveMessage(chatId, "user", message);

      // Generate AI response
      const response = await apiRequest("/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message,
          history: messages
        })
      });

      const reply = response.data.reply;

      // Save AI response
      await saveMessage(chatId, "assistant", reply);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: reply
        }
      ]);

      await loadChats();

    } catch (err) {
      setError(err.message || "Unable to get AI response");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="ai-chat-page">

      <div className="ai-chat-header">
        <div>
          <h1>PulseWorks AI Chat</h1>
          <p>Your intelligent workspace assistant</p>
        </div>

        <span className="ai-status">AI Assistant</span>
      </div>

      <div className="chat-layout">

        {/* CHAT HISTORY */}
        <aside className="chat-sidebar">

          <button
            className="new-chat-button"
            onClick={createNewChat}
            disabled={loading}
          >
            + New Chat
          </button>

          <h3>Previous Chats</h3>

          {chats.map((chat) => (
            <button
              key={chat._id}
              className={`chat-history-item ${
                currentChatId === chat._id ? "selected" : ""
              }`}
              onClick={() => openChat(chat._id)}
              disabled={loading}
            >
              {chat.title}
            </button>
          ))}

        </aside>

        {/* CHAT WINDOW */}
        <div className="ai-chat-container">

          <div className="ai-chat-messages">

            {messages.length === 0 && (
              <div className="chat-welcome">
                <h2>Hello! I'm PulseWorks AI 👋</h2>
                <p>How can I help you today?</p>
              </div>
            )}

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`chat-message ${msg.role}`}
              >
                <div className="chat-avatar">
                  {msg.role === "user" ? "You" : "AI"}
                </div>

                <div className="chat-bubble">
                  {msg.role === "assistant" ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chat-message assistant">
                <div className="chat-avatar">AI</div>

                <div className="chat-bubble typing">
                  AI is thinking...
                </div>
              </div>
            )}

          </div>

          {error && (
            <p className="chat-error">{error}</p>
          )}

          <form
            className="ai-chat-input"
            onSubmit={handleSend}
          >
            <input
              type="text"
              placeholder="Ask PulseWorks AI anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
            >
              {loading ? "Sending..." : "Send"}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}

export default AIChat;
