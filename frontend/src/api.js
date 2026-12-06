const API = import.meta.env.VITE_API_URL || "http://localhost:8080";

export const WS_URL = API.replace(/^http/, "ws") + "/ws/chat";

export const getToken = () => localStorage.getItem("token");

// Small fetch wrapper: adds the JWT, parses JSON, throws Error(message) on failure.
export async function api(path, { method = "GET", body } = {}) {
  const token = getToken();
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(API + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // empty body (e.g. 204)
  }

  if (res.status === 401 && token) {
    window.dispatchEvent(new Event("auth-expired"));
  }
  if (!res.ok) throw new Error(data?.error || "Request failed");
  return data;
}
