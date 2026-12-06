# OpenChat (Spring Boot + React)

AI chatbot: Spring Boot 3 / Java 21 backend, MongoDB, JWT auth, WebSocket chat, Gemini replies, React (Vite) frontend.

## What you need installed
- Java 21 and Maven (or open `backend/` in IntelliJ / VS Code)
- Node 18+
- MongoDB running locally on `mongodb://localhost:27017`
- A Gemini API key (https://aistudio.google.com/apikey)

## Run the backend
```
cd backend
export GEMINI_API_KEY=your_key_here      # Windows PowerShell: $env:GEMINI_API_KEY="your_key_here"
mvn spring-boot:run
```
Runs on http://localhost:8080. Optional variables: `MONGODB_URI`, `JWT_SECRET` (32+ chars), `FRONTEND_ORIGIN`.

## Run the frontend
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173, sign up, and start chatting.
If the backend is not on port 8080, copy `.env.example` to `.env` and change `VITE_API_URL`.

## API
| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/signup, /api/auth/login | Get a JWT |
| POST | /api/chat | Send a message over REST (same logic as the WebSocket) |
| GET | /api/conversations | List my chats |
| GET | /api/conversations/{id}/messages | Messages of a chat |
| DELETE | /api/conversations/{id} | Delete a chat |
| PUT | /api/messages/{id}/rating | Body: `{"rating":"UP"\|"DOWN","feedback":"..."}` |
| GET/PUT | /api/settings | Chatbot name and theme |
| WS | /ws/chat?token=JWT | Real-time chat |

WebSocket messages:
- client sends `{"conversationId": null, "message": "Hi", "category": "casual"}` (`conversationId` is null for a new chat)
- server replies `{"type":"reply","data":{...}}` or `{"type":"error","error":"..."}`

Send `Authorization: Bearer <token>` on every REST call except signup/login.

## Notes
- Chat categories (casual, professional, creative) change the AI's system prompt. The category is fixed when a chat is created.
- The AI receives the last 10 messages of the chat as context.
- Rate limit: 20 messages per user per minute (`app.rate-limit.per-minute`), kept in memory.
- Caching: the reply to the first message of a chat is cached in memory (same category + same text). It is cleared on restart.
- Not included on purpose: Docker, CI/CD, hosting, Redis, admin panel/analytics.
