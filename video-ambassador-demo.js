import { createNuanceConversation } from "@nuancelabs/js-sdk";

const $ = (id) => document.getElementById(id);
const video = $("avatarVideo");
const audio = $("avatarAudio");
const startButton = $("startButton");
const endButton = $("endButton");
const statusLabel = $("status");
const liveLabel = $("liveLabel");
const liveDot = $("liveDot");
const transcript = $("transcript");
const subtitle = $("subtitle");
const errorBox = $("errorBox");
let conversation;
let finalLines = [];
let assistantLine = "";
const tokenEndpoint = import.meta.env.VITE_NUANCE_TOKEN_ENDPOINT || "/api/nuance-token";

function setStatus(text, live = false) {
  statusLabel.textContent = text;
  liveLabel.textContent = live ? "Conversation live" : text;
  liveDot.classList.toggle("on", live);
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.add("show");
}

function appendLine(speaker, text) {
  const clean = String(text || "").trim();
  if (!clean) return;
  finalLines.push(`${speaker}: ${clean}`);
  transcript.textContent = finalLines.slice(-12).join("\n");
  transcript.scrollTop = transcript.scrollHeight;
}

async function runToolCall(call) {
  try {
    if (call.name !== "show_note") return { error: { message: `Can't run ${call.name} in this demo.` } };
    const args = call.arguments ?? {};
    const text = typeof args.text === "string" ? args.text.trim().slice(0, 280) : "";
    const title = typeof args.title === "string" ? args.title.trim().slice(0, 80) : "";
    if (!text) return { error: { message: "A note needs some text." } };
    $("noteTitle").textContent = title || "A note to keep";
    $("noteText").textContent = text;
    $("noteCard").classList.add("show");
    return { ok: true, shown: true };
  } catch {
    return { error: { message: "The note could not be displayed." } };
  }
}

function handleInterfaceEvent(event) {
  if (event.type === "session.output_transcript.delta") {
    const delta = String(event.delta || "");
    assistantLine += delta;
    subtitle.textContent = assistantLine;
  } else if (event.type === "session.output_transcript.done") {
    appendLine("Riley", event.transcript || event.text || assistantLine);
    assistantLine = "";
    subtitle.textContent = "";
  } else if (event.type === "session.input_transcript.done") {
    appendLine("You", event.transcript || event.text || "");
  }
}

startButton.addEventListener("click", async () => {
  errorBox.classList.remove("show");
  startButton.disabled = true;
  setStatus("Connecting…");
  try {
    conversation = createNuanceConversation({
      token: async () => {
        const response = await fetch(tokenEndpoint, { method: "POST", headers: { "Content-Type": "application/json" } });
        if (!response.ok) throw new Error(await response.text() || "Could not prepare the live session.");
        return (await response.json()).token;
      },
    });
    conversation.onToolCall(async (call) => {
      const result = await runToolCall(call);
      await conversation.sendToolResult(call.callId, result);
    });
    conversation.onChange((event) => {
      if (event.type === "state-changed") {
        if (event.state === "connected") {
          $("placeholder").hidden = true;
          endButton.disabled = false;
          setStatus("Connected", true);
        } else if (event.state === "connecting" || event.state === "queued") {
          setStatus(event.state === "queued" ? "Finding available capacity…" : "Connecting…");
        } else if (event.state === "failed") {
          startButton.disabled = false;
          endButton.disabled = true;
          $("placeholder").hidden = false;
          setStatus("Could not connect");
        }
      } else if (event.type === "tracks-changed") {
        conversation.avatar.videoTrack?.attach(video);
        conversation.avatar.audioTrack?.attach(audio);
      } else if (event.type === "avatar-preparing") {
        setStatus("Riley is getting ready…");
      } else if (event.type === "avatar-presented") {
        void conversation.sendInterfaceEvent({ type: "response.create", response: { instructions: "Begin the conversation using the exact opening line in your system prompt." } });
      } else if (event.type === "session-ended") {
        $("placeholder").hidden = false;
        startButton.disabled = false;
        endButton.disabled = true;
        setStatus("Call ended");
      }
    });
    conversation.onInterfaceEvent(handleInterfaceEvent);
    await conversation.connect();
  } catch (error) {
    $("placeholder").hidden = false;
    startButton.disabled = false;
    endButton.disabled = true;
    setStatus("Ready when you are");
    const message = error?.message || "Unable to start the live conversation.";
    showError(message.includes("NUANCE_API_KEY") ? "The n8n token endpoint could not access its Nuance credential. Check the inactive demo workflow configuration." : message);
  }
});

endButton.addEventListener("click", async () => {
  endButton.disabled = true;
  if (conversation) await conversation.disconnect();
});
