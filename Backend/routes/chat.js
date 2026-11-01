import express from "express";
import Thread from "../models/Thread.js";
import retrieveContext from "../utils/rag.js";
import { chatWithTools, TOOL_RULES } from "../chatWithTools.js";

const router = express.Router();

// only THIS user's threads, and only the fields the sidebar needs
router.get("/thread", async (req, res) => {
  try {
    const threads = await Thread.find({ userId: req.userId })
      .select("threadId title updatedAt")
      .sort({ updatedAt: -1 });
    res.json(threads);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to fetch threads" });
  }
});

router.get("/thread/:threadId", async (req, res) => {
  try {
    const thread = await Thread.findOne({ threadId: req.params.threadId, userId: req.userId });
    if (!thread) return res.status(404).json({ error: "Thread not found" });
    res.json(thread.messages);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to fetch chat" });
  }
});

router.delete("/thread/:threadId", async (req, res) => {
  try {
    const deleted = await Thread.findOneAndDelete({ threadId: req.params.threadId, userId: req.userId });
    if (!deleted) return res.status(404).json({ error: "Thread not found" });
    res.status(200).json({ success: "Thread deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to delete thread" });
  }
});

router.post("/chat", async (req, res) => {
  const { threadId, message } = req.body;

  if (!threadId || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "missing required fields" });
  }
  if (message.length > 2000) {
    return res.status(400).json({ error: "Message is too long (max 2000 characters)." });
  }

  try {
    let thread = await Thread.findOne({ threadId, userId: req.userId });
    if (!thread) {
      thread = new Thread({ threadId, userId: req.userId, title: message.slice(0, 50), messages: [] });
    }

    // last 6 messages as history. Taken BEFORE adding the new message, so it isn't sent twice.
    const history = thread.messages.slice(-6).map((m) => ({ role: m.role, content: m.content }));

    const context = await retrieveContext(message); // your existing RAG step

    const messages = [
      { role: "system", content: TOOL_RULES },
      ...history,
      {
        role: "user",
        content: `Context from the knowledge base:\n${context || "No relevant information was found in the knowledge base."}\n\nQuestion: ${message}`,
      },
    ];

    const { answer, toolsUsed } = await chatWithTools({ messages, userId: req.userId });
    if (!answer) throw new Error("AI service did not return a reply.");

    // save the PLAIN question (not the context-stuffed one) and the answer
    thread.messages.push({ role: "user", content: message });
    thread.messages.push({ role: "assistant", content: answer, toolsUsed });
    thread.updatedAt = new Date();
    await thread.save();

    res.status(200).json({ reply: answer, toolsUsed, threadId: thread.threadId, title: thread.title });
  }  catch (err) {
  console.log(err);
  if (err.code === 11000) return res.status(409).json({ error: "This chat ID is already in use. Please start a new chat." });
  if (err.status === 429) return res.status(429).json({ error: "The AI service is busy. Please wait a minute and try again." });
  res.status(500).json({ error: "Something went wrong. Please try again." });
}
});

export default router;