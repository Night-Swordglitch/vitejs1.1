// =========================
// BASIC DOM HOOKS
// =========================
const bootState = document.getElementById("bootState");
const bootPct = document.getElementById("bootPct");
const progressFill = document.getElementById("progressFill");
const corePct = document.getElementById("corePct");
const logs = document.getElementById("logs");
const statusLabel = document.getElementById("statusLabel");

const convoPanel = document.getElementById("convoPanel");
const convoLog = document.getElementById("convoLog");
const convoInput = document.getElementById("convoInput");
const convoSend = document.getElementById("convoSend");

let audioUnlocked = true;
let synth = window.speechSynthesis;
let recognition;

// =========================
// SPEECH FUNCTIONS
// =========================
function speak(text) {
  if (!audioUnlocked || !synth) return;
  if (synth.speaking) synth.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "en-US";
  utter.pitch = 1;
  utter.rate = 1;
  synth.speak(utter);
}

// =========================
// BOOT ANIMATION
// =========================
let pct = 0;

function bootSequence() {
  const interval = setInterval(() => {
    pct += Math.floor(Math.random() * 5) + 1;
    if (pct > 100) pct = 100;

    progressFill.style.width = pct + "%";
    corePct.textContent = pct + "%";
    bootPct.textContent = pct + "%";

    const bootLines = [
      "Loading core AI modules…",
      "Routing power to arc reactor…",
      "Activating neural speech matrix…",
      "Engaging holographic interface…",
      "Running deep system diagnostic…",
      "Synchronizing HUD layers…",
      "Calibrating sensor array…",
      "Unlocking encrypted memory cores…",
      "Stabilizing energy conduits…",
      "Booting logic processor…",
      "Authenticating security tokens…",
      "Scanning environment…",
      "Establishing uplink…",
      "Boot System Complete. All systems online..."
    ];

    const randomLine = bootLines[Math.floor(Math.random() * bootLines.length)];
    logs.innerHTML += randomLine + "<br>";
    logs.scrollTop = logs.scrollHeight;

    if (pct === 100) {
      clearInterval(interval);
      bootComplete();
    }
  }, 650);
}

function bootComplete() {
  bootState.textContent = "SYSTEM ONLINE";
  statusLabel.textContent = "Online";

  setTimeout(() => {
    const greeting = "Boot sequence complete. Hello Bro. How can I assist?";
    addJarvisMessage(greeting);
    speak(greeting);

    startListening();
  }, 700);
}

// =========================
// CONVERSATION LOGGING
// =========================
function addUserMessage(msg) {
  convoLog.innerHTML += `<div class="msg user"><span>You:</span> ${msg}</div>`;
  convoLog.scrollTop = convoLog.scrollHeight;
}

function addJarvisMessage(msg) {
  convoLog.innerHTML += `<div class="msg jarvis"><span>JARVIS:</span> ${msg}</div>`;
  convoLog.scrollTop = convoLog.scrollHeight;
}

// =========================
// AI PROXY CONFIG
// =========================
const AI_PROXY_URL = "https://jarvis-proxy-hu0o.onrender.com/ai"; // replace with your deployed URL

// =========================
// HANDLE INPUT
// =========================
async function handleInput(text) {
  if (!text) return;
  addUserMessage(text);
  convoInput.value = "";

  try {
    const response = await fetch(AI_PROXY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text })
    });
    const data = await response.json();
    const reply = data.reply || "No response from AI";
    addJarvisMessage(reply);
    speak(reply);
  } catch (err) {
    console.error("AI fetch error:", err);
    addJarvisMessage("Error: Unable to contact AI proxy.");
    speak("Error: Unable to contact AI proxy.");
  }
}

function sendMessage() {
  const text = convoInput.value.trim();
  handleInput(text);
}

convoSend.addEventListener("click", sendMessage);
convoInput.addEventListener("keydown", e => {
  if (e.key === "Enter") sendMessage();
});

// =========================
// SPEECH RECOGNITION
// =========================
function startListening() {
  if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) return;

  recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.lang = "en-US";

  recognition.onresult = e => {
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) {
        const text = e.results[i][0].transcript.trim();
        handleInput(text);
      }
    }
  };

  recognition.onerror = e => console.error("Speech recognition error:", e);
  recognition.start();
}

// =========================
// START BOOT
// =========================
bootSequence();
