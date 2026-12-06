import { useState } from "react";
import { api } from "./api.js";

export default function SettingsModal({ user, onSaved, onClose }) {
  const [chatbotName, setChatbotName] = useState(user.chatbotName);
  const [theme, setTheme] = useState(user.theme);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setError("");
    setBusy(true);
    try {
      const data = await api("/api/settings", {
        method: "PUT",
        body: { chatbotName, theme },
      });
      onSaved(data);
      onClose();
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Settings</h2>

        <label>
          Chatbot name
          <input
            value={chatbotName}
            maxLength={30}
            onChange={(e) => setChatbotName(e.target.value)}
          />
        </label>

        <label>
          Theme
          <select value={theme} onChange={(e) => setTheme(e.target.value)}>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </label>

        {error && <div className="errorMessage">{error}</div>}

        <div className="modalActions">
          <button onClick={onClose}>Cancel</button>
          <button className="primary" onClick={save} disabled={busy}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
