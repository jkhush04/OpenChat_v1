# Nova Assist: AI Helpdesk Assistant (RAG + MCP Tools)
 
Nova Assist is a full-stack chat assistant for employee helpdesk questions. It answers policy and IT how-to questions from a knowledge base (RAG), and it can **raise support tickets** and **check ticket status** by calling tools exposed through an **MCP (Model Context Protocol) server**.
 
> Built as an independent prototype for the TCS Xplore **Zeta Innovate** challenge. "Nova IT Services", its policies and its tickets are **fictional demo data**. This is not an official TCS tool.
 
**Demo video:** [ADD YOUR VIDEO LINK HERE]
 
## The problem
 
Employees keep asking the same questions: how many leaves do I get, how do I set up the VPN, what do I do about a lost laptop. A general language model does not know a company's own policies, cannot create a ticket, and cannot report the live status of one. Nova Assist combines three things to solve this:
 
1. **RAG** to answer from the company's own documents.
2. **MCP tools** to take actions and read live data (tickets).
3. **A tool-calling loop** so the model decides which of these a question needs.
## What it does
 
- Answers policy and how-to questions from 15 knowledge-base documents.
- Creates a ticket (category, priority, summary, description) when the user asks for one.
- Reports the current status of a ticket by its ID (for example `T-1001`).
- Remembers the recent conversation (last 6 messages) so follow-up questions work.
- Says it does not know when the documents do not contain the answer.
- Shows which tool was used under the reply (for example "Used tool: create_ticket").
- Keeps each browser's chats and tickets private using an anonymous per-browser user ID.
## How a question is handled
 
```mermaid
flowchart LR
    U[User in browser] --> UI[React UI]
    UI -->|"/api/chat + x-user-id"| API[Express API]
    API -->|embed question, search| PC[(Pinecone)]
    API -->|"history + context + question + tool list"| LLM[Gemini]
    LLM -->|"tool call requested"| API
    API -->|"callTool + userId"| MCP[MCP server]
    MCP --> DB[(MongoDB: tickets)]
    API <--> TH[(MongoDB: threads)]
    LLM -->|final answer| API --> UI
```
 
1. The backend embeds the question and retrieves the most relevant chunks from Pinecone.
2. It sends the recent history, the retrieved context and the question to Gemini, along with the list of available MCP tools.
3. If Gemini needs a tool, the backend runs it on the MCP server and returns the result to Gemini. This repeats for at most 3 rounds.
4. The final answer and the list of tools used are saved in the thread and returned to the UI.
## MCP tools
 
| Tool | Purpose | Inputs |
| --- | --- | --- |
| `create_ticket` | Create a support ticket | `category`, `priority` (P1 to P4), `summary`, `description` |
| `get_ticket_status` | Get the current status of a ticket | `ticketId` (format `T-1001`) |
 
Input values are validated with Zod. Categories are Network, Hardware, Software, Access, Email, HR-Systems and Security. The priorities, categories and response times match the ticketing guide in the knowledge base.
 
**Security design:** the `userId` is never chosen by the model. It is removed from the tool schema that the model sees, and the backend adds it from the request. A user can therefore only create and read their own tickets.
 
## Knowledge base
 
`Backend/nova-helpdesk-knowledge-base/` contains 15 documents written for this project: leave policy, work from home and working hours, code of conduct, onboarding, VPN, password and MFA, laptop support, software requests, access requests, email and Teams, travel and expenses, holiday calendar, data handling, phishing reporting, and the ticketing guide (categories, priorities and target times).
 
## Evaluation
 
`eval/test-questions.md` contains 25 test questions with expected answers: 20 answerable from the documents, 3 that the documents do not cover (the assistant should say it does not know), and 2 for the MCP tools.
 
| Test group | Result |
| --- | --- |
| Questions answered from documents (20) | [X] / 20 correct |
| Questions the documents do not cover (3) | [X] / 3 correctly declined |
| Tool questions (2) | [X] / 2 correct |
 
[Add one or two lines on what failed and what you learned.]
 
## Technology stack
 
| Area | Technology |
| --- | --- |
| Frontend | React, Vite, react-markdown |
| Backend | Node.js, Express 5 |
| Chat model | Google Gemini, through Google's OpenAI-compatible endpoint (model set in `GEMINI_MODEL`) |
| Embeddings and vector search | Gemini embeddings, Pinecone, LangChain |
| Tools | MCP server using `@modelcontextprotocol/sdk` and Zod |
| Database | MongoDB with Mongoose (threads and tickets) |
| Deployment | Docker, Docker Compose, Nginx |
 
## Run locally
 
### 1. Configure the backend
 
Create `Backend/.env`:
 
```dotenv
GEMINI_API_KEY=your_google_ai_studio_key
GEMINI_MODEL=your_gemini_model_name
MONGODB_URI=mongodb://127.0.0.1:27017/openchat
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX_NAME=your_index_name
```
 
The Pinecone index must use the vector dimension of the embedding model. Gemini model names change over time, so choose one that is currently available for your key. Never commit `.env` files.
 
### 2. Start the backend
 
```bash
cd Backend
npm install
npm run ingest   # loads the knowledge base into Pinecone (re-run after editing documents)
npm run dev
```
 
The API listens on `http://localhost:8080`. The MCP server is started automatically by the backend as a child process. You should see `MCP tools ready: create_ticket, get_ticket_status` in the log.
 
### 3. Start the frontend
 
```bash
cd Frontend
npm install
npm run dev
```
 
### Docker Compose
 
```bash
docker compose up --build
```
 
The app is served at `http://localhost:3000`, and Nginx proxies `/api` to the backend.
 
### Test the MCP server on its own
 
```bash
cd Backend
npx @modelcontextprotocol/inspector node mcp-server/index.js
```
 
## Project structure
 
```text
.
├── Backend/
│   ├── mcp-server/                    # MCP server: create_ticket, get_ticket_status
│   ├── nova-helpdesk-knowledge-base/  # 15 fictional company documents
│   ├── models/Thread.js               # Thread and message schema (with userId)
│   ├── routes/chat.js                 # Chat and thread routes
│   ├── scripts/ingest.js              # Chunk, embed and index documents
│   ├── utils/
│   │   ├── mcpClient.js               # Starts the MCP server, lists and runs tools
│   │   ├── rag.js                     # Retrieval from Pinecone
│   │   └── vectorStore.js             # Embeddings and Pinecone setup
│   ├── chatWithTools.js               # Model call and tool-calling loop
│   └── server.js                      # Express app, user-id check, rate limit
├── Frontend/src/                      # React chat UI, API helper (api.js)
├── eval/test-questions.md             # Evaluation questions
└── docker-compose.yml
```
 
## API
 
All `/api` requests need an `x-user-id` header (the frontend creates one per browser).
 
| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/chat` | Send a message. Returns `reply`, `toolsUsed`, `threadId`, `title` |
| `GET` | `/api/thread` | List this user's threads |
| `GET` | `/api/thread/:threadId` | Get messages of one of this user's threads |
| `DELETE` | `/api/thread/:threadId` | Delete one of this user's threads |
 
## Safety and reliability measures
 
- Tool inputs are validated with Zod, and the model can only pick allowed categories and priorities.
- The model never controls `userId`. Threads and tickets are filtered by the user's ID.
- Request body size is limited, and messages are limited to 2000 characters.
- Rate limiting on the API protects the model quota.
- Raw internal errors are not returned to users.
- The model is instructed to treat document text and tool results as data, not as instructions, and to say it does not know when the context has no answer.
## Limitations and future work
 
- Users are identified by an anonymous browser ID, not by login. Real authentication would be the next step.
- The ticket system is a demo. Tickets are created and read, but there is no agent side to update them.
- Retrieved sources are not yet shown as citations in the UI.
- No automated tests or CI pipeline yet. Testing so far is the 25-question evaluation set and manual checks.
- Quality depends on the chosen Gemini model and its free-tier limits.

