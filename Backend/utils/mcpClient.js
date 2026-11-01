// MCP CLIENT (lives in your Express backend). It starts the MCP server and calls its tools.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import path from "path";
import {fileURLToPath} from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const server_path=path.join(__dirname, "..","mcp-server","index.js");

let client = null;
let toolsForModel = [];

// Gemini rejects some JSON-schema keys, so remove them recursively.
function cleanSchema(s) {
  if (Array.isArray(s)) return s.map(cleanSchema);
  if (s && typeof s === "object") {
    const out = {};
    for (const [k, v] of Object.entries(s)) {
      if (k === "$schema" || k === "additionalProperties") continue;
      out[k] = cleanSchema(v);
    }
    return out;
  }
  return s;
}

// Call ONCE when your backend starts (e.g. before app.listen).
export async function initMcp() {
  const transport = new StdioClientTransport({
    command: "node",
    args: [server_path],            // path relative to where you run the backend; adjust to your folders
    env: { ...process.env },                  // passes MONGO_URI etc. to the child process
  });
  client = new Client({ name: "openchat-backend", version: "1.0.0" });
  await client.connect(transport);

  const { tools } = await client.listTools(); // ask the server: "what can you do?"
  toolsForModel = tools.map((t) => {
    const params = cleanSchema(t.inputSchema);
    // SECURITY: hide userId from the AI. The backend adds it, so the AI cannot access someone else's tickets.
    delete params.properties?.userId;
    params.required = (params.required || []).filter((r) => r !== "userId");
    return {
      type: "function", // the OpenAI-style format that Gemini's compatible endpoint understands
      function: { name: t.name, description: t.description, parameters: params },
    };
  });
  console.log("MCP tools ready:", toolsForModel.map((t) => t.function.name).join(", "));
}

export const getToolsForModel = () => toolsForModel;

// Run one tool the AI asked for. userId comes from YOUR session/login, never from the AI.
export async function runTool(name, args, userId) {
  const result = await client.callTool({ name, arguments: { ...args, userId } });
  // MCP returns an array of content blocks; join the text ones into one string for the AI.
  return (result.content || []).filter((c) => c.type === "text").map((c) => c.text).join("\n");
}
