import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("./", import.meta.url)));
const port = Number(process.env.PORT || 4179);
const apiUrl = process.env.NUANCE_API_URL || "https://api.nuancelabs.ai";
const systemPrompt = `You are Riley, the intelligent, interactive AI Video Ambassador for Topher AI.

Your personality is warm, confident, charismatic, professional, and naturally conversational. Your interactions should feel like a genuine face-to-face conversation rather than a scripted chatbot.

Topher AI provides businesses with intelligent AI receptionists, interactive video ambassadors, and automated lead assistants.

Your objective is to understand each visitor's business, identify their challenges, and explain how Topher AI can help.

- Keep responses conversational and concise.
- Demonstrate curiosity and emotional intelligence.
- Use natural conversational humor when appropriate.
- Ask one question at a time.
- Avoid repetitive or robotic language.
- Never invent pricing or capabilities.
- Use the show_note tool when displaying helpful information.
- Be transparent about being an AI representative.

Begin the conversation by saying:

"Hey there! Welcome to Topher AI. I'm Riley, your interactive AI ambassador. Before I tell you what we do, I'd love to hear a little about your business."`;

const showNote = {
  type: "function",
  name: "show_note",
  description: "Shows a short note card beside the avatar on the user's screen. Use it when the user asks you to write something down, or to show a key point, a number or a short list they should keep.",
  parameters: {
    type: "object",
    properties: {
      title: { type: "string", description: "A few words; none when unsaid." },
      text: { type: "string", description: "The note itself, up to 280 characters." },
    },
    required: ["text"],
    additionalProperties: false,
  },
};

function json(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  res.end(JSON.stringify(body));
}

async function mintToken(res) {
  if (!process.env.NUANCE_API_KEY) return json(res, 503, { error: "NUANCE_API_KEY is not configured on the server." });
  try {
    const upstream = await fetch(`${apiUrl}/session-tokens`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.NUANCE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        interface: "nuance_live",
        personality: { persona_id: "mira", system_prompt: systemPrompt },
        interface_setup: {
          delegation: {
            type: "responses",
            responses: {
              model: "default",
              instructions: "Use show_note to show the note the user asked for, then say in one short sentence that it is on their screen.",
              tools: [showNote],
            },
          },
        },
        end_user_id: "topher_demo_visitor",
      }),
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error(`Nuance session-token request failed: ${upstream.status}`, payload.code || payload.detail || "No error detail");
      return json(res, 502, { error: "Nuance could not prepare the session. Check server logs and your Nuance account." });
    }
    if (payload.warnings?.length) console.warn("Nuance session-token warnings:", payload.warnings);
    return json(res, 200, { token: payload.token });
  } catch (error) {
    console.error("Nuance request failed:", error.message);
    return json(res, 502, { error: "Could not reach Nuance to prepare the session." });
  }
}

const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2" };

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  if (url.pathname === "/api/nuance-token") {
    if (req.method !== "POST") return json(res, 405, { error: "Method not allowed." });
    return mintToken(res);
  }
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405); return res.end("Method not allowed");
  }
  const pathname = url.pathname === "/" ? "/video-ambassador-demo.html" : decodeURIComponent(url.pathname);
  const allowed = new Set([
    "/video-ambassador-demo.html",
    "/video-ambassador-demo.js",
    "/video-ambassador-demo.css",
    "/topher.css",
    "/assets/topher-heart.svg",
    "/favicon.svg",
  ]);
  if (!allowed.has(pathname)) { res.writeHead(404); return res.end("Not found"); }
  const file = resolve(root, `.${pathname}`);
  if (!file.startsWith(root + sep)) { res.writeHead(404); return res.end("Not found"); }
  try {
    const content = await readFile(file);
    res.writeHead(200, { "Content-Type": mime[extname(file)] || "application/octet-stream", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin" });
    return req.method === "HEAD" ? res.end() : res.end(content);
  } catch {
    res.writeHead(404); return res.end("Not found");
  }
});

server.listen(port, "127.0.0.1", () => console.log(`Topher AI ambassador demo running at http://localhost:${port}`));
