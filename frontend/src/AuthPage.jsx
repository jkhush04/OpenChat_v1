import { useState } from "react";
import { api } from "./api.js";

export default function AuthPage({ onAuth }) {
  const [mode, setMode] = useState("login"); // login | signup
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const body =
        mode === "signup" ? { name, email, password } : { email, password };
      const data = await api(`/api/auth/${mode}`, { method: "POST", body });
      onAuth(data);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  return (
    <div className="authPage">
      <form className="authCard" onSubmit={submit}>
        <h1>OpenChat</h1>
        <p className="muted">
          {mode === "login" ? "Log in to continue" : "Create your account"}
        </p>

        {mode === "signup" && (
          <input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        )}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password (min 6 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <div className="errorMessage">{error}</div>}

        <button type="submit" className="primary" disabled={busy}>
          {busy ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
        </button>

        <p className="muted switch">
          {mode === "login" ? "No account yet? " : "Already have an account? "}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setError("");
              setMode(mode === "login" ? "signup" : "login");
            }}
          >
            {mode === "login" ? "Sign up" : "Log in"}
          </a>
        </p>
      </form>
    </div>
  );
}
