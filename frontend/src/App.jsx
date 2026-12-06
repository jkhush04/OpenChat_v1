import { useEffect, useState } from "react";
import AuthPage from "./AuthPage.jsx";
import ChatApp from "./ChatApp.jsx";

const loadUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

export default function App() {
  const [user, setUser] = useState(loadUser);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  const saveUser = (u) => {
    localStorage.setItem("user", JSON.stringify(u));
    setUser(u);
  };

  const handleAuth = (data) => {
    localStorage.setItem("token", data.token);
    saveUser({
      name: data.name,
      email: data.email,
      chatbotName: data.chatbotName,
      theme: data.theme,
    });
  };

  // token expired or rejected by the server
  useEffect(() => {
    window.addEventListener("auth-expired", logout);
    return () => window.removeEventListener("auth-expired", logout);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = user?.theme || "dark";
  }, [user?.theme]);

  if (!user) return <AuthPage onAuth={handleAuth} />;

  return (
    <ChatApp
      user={user}
      onUserChange={(patch) => saveUser({ ...user, ...patch })}
      onLogout={logout}
    />
  );
}
