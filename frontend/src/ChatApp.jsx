import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import { api, getToken, WS_URL } from "./api.js";
import Sidebar from "./Sidebar.jsx";
import SettingsModal from "./SettingsModal.jsx";

const CATEGORIES = ["casual", "professional", "creative"];

export default function ChatApp({ user, onUserChange, onLogout }) {
  const [conversations, setConversations] = useState([]);
  const [currentId, setCurrentId] = useState(null); // null = new chat
  const [category, setCategory] = useState("casual");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);
  const [showSettings, setShowSettings] = useState(false);

  const wsRef = useRef(null);
  const pendingRef = useRef(false);
  const lastSentRef = useRef("");
  const bottomRef = useRef(null);

  // A message was sent but no reply arrived: undo the optimistic message and show why.
  const failPending = useCallback((msg) => {
    if (!pendingRef.current) return;
    pendingRef.current = false;
    setMessages((prev) => prev.filter((m) => m.id !== "pending"));
    setInput(lastSentRef.current);
    setLoading(false);
    setError(msg);
  }, []);

  // Load the chat list once
  useEffect(() => {
    api("/api/conversations").then(setConversations).catch((e) => setError(e.message));
  }, []);

  // WebSocket connection (reconnects automatically)
  useEffect(() => {
    let ws;
    let timer;
    let closedByUs = false;

    const connect = () => {
      ws = new WebSocket(`${WS_URL}?token=${encodeURIComponent(getToken())}`);
      wsRef.current = ws;

      ws.onopen = () => setConnected(true);

      ws.onclose = (e) => {
        setConnected(false);
        failPending("Connection lost. Please try again.");
        if (closedByUs) return;
        if (e.code === 1008) {
          onLogout(); // server rejected our token
          return;
        }
        timer = setTimeout(connect, 2000);
      };

      ws.onmessage = (e) => {
        const data = JSON.parse(e.data);
        if (data.type === "reply") {
          const r = data.data;
          pendingRef.current = false;
          setMessages((prev) => [
            ...prev.filter((m) => m.id !== "pending"),
            r.userMessage,
            r.assistantMessage,
          ]);
          setCurrentId(r.conversationId);
          setCategory(r.category);
          setConversations((prev) => [
            {
              id: r.conversationId,
              title: r.title,
              category: r.category,
              updatedAt: r.assistantMessage.createdAt,
            },
            ...prev.filter((c) => c.id !== r.conversationId),
          ]);
          setLoading(false);
        } else if (data.type === "error") {
          failPending(data.error);
        }
      };
    };

    connect();
    return () => {
      closedByUs = true;
      clearTimeout(timer);
      ws.close();
    };
  }, []);

  // hide errors after 5 seconds
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(null), 5000);
    return () => clearTimeout(t);
  }, [error]);

  // keep the newest message in view
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = () => {
    const text = input.trim();
    if (!text || loading) return;
    if (wsRef.current?.readyState !== WebSocket.OPEN) {
      setError("Not connected yet. Reconnecting...");
      return;
    }
    lastSentRef.current = text;
    pendingRef.current = true;
    setMessages((prev) => [...prev, { id: "pending", role: "user", content: text }]);
    setInput("");
    setError(null);
    setLoading(true);
    wsRef.current.send(
      JSON.stringify({ conversationId: currentId, message: text, category })
    );
  };

  const newChat = () => {
    setCurrentId(null);
    setMessages([]);
    setCategory("casual");
    setInput("");
  };

  const openChat = async (c) => {
    try {
      const list = await api(`/api/conversations/${c.id}/messages`);
      setMessages(list);
      setCurrentId(c.id);
      setCategory(c.category);
    } catch (e) {
      setError(e.message);
    }
  };

  const deleteChat = async (id) => {
    if (!window.confirm("Delete this chat?")) return;
    try {
      await api(`/api/conversations/${id}`, { method: "DELETE" });
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (id === currentId) newChat();
    } catch (e) {
      setError(e.message);
    }
  };

  const rate = async (msg, rating) => {
    let feedback = null;
    if (rating === "DOWN") {
      feedback = window.prompt("What went wrong? (optional)");
    }
    try {
      const updated = await api(`/api/messages/${msg.id}/rating`, {
        method: "PUT",
        body: { rating, feedback },
      });
      setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="app">
      <Sidebar
        conversations={conversations}
        currentId={currentId}
        disabled={loading}
        userName={user.name}
        onNew={newChat}
        onOpen={openChat}
        onDelete={deleteChat}
      />

      <main className="chatWindow">
        <header className="navbar">
          <span className="botName">
            {user.chatbotName}
            <span className={connected ? "dot online" : "dot"} title={connected ? "Connected" : "Connecting..."} />
          </span>
          <div className="navActions">
            <button onClick={() => setShowSettings(true)}>Settings</button>
            <button onClick={onLogout}>Log out</button>
          </div>
        </header>

        <div className="chats">
          {messages.length === 0 && (
            <div className="emptyState">
              <h2>Start a new chat</h2>
              <p className="muted">Pick a style, then send your first message.</p>
              <div className="categoryPicker">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    className={c === category ? "primary" : ""}
                    onClick={() => setCategory(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) =>
            m.role === "user" ? (
              <div className="userDiv" key={m.id}>
                <p className="userMessage">{m.content}</p>
              </div>
            ) : (
              <div className="gptDiv" key={m.id}>
                <div className="botLabel">{user.chatbotName}</div>
                <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{m.content}</ReactMarkdown>
                <div className="rating">
                  <button
                    className={m.rating === "UP" ? "iconBtn selected" : "iconBtn"}
                    title="Good response"
                    onClick={() => rate(m, "UP")}
                  >
                    👍
                  </button>
                  <button
                    className={m.rating === "DOWN" ? "iconBtn selected" : "iconBtn"}
                    title="Bad response"
                    onClick={() => rate(m, "DOWN")}
                  >
                    👎
                  </button>
                </div>
              </div>
            )
          )}

          {loading && (
            <div className="gptDiv thinking">
              <span /> <span /> <span />
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="chatInput">
          {currentId && <div className="muted small">Style: {category}</div>}
          <div className="inputBox">
            <input
              placeholder={`Message ${user.chatbotName}`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <button className="primary" onClick={send} disabled={loading || !input.trim()}>
              Send
            </button>
          </div>
          {error && <div className="errorMessage">{error}</div>}
        </div>
      </main>

      {showSettings && (
        <SettingsModal
          user={user}
          onSaved={(s) => onUserChange({ chatbotName: s.chatbotName, theme: s.theme })}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
