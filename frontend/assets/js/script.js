// Convert <i data-lucide="..."> into inline SVG
lucide.createIcons();

const API_URL = "http://localhost:3000/chat";

const form     = document.getElementById("form");
const input    = document.getElementById("input");
const sendBtn  = document.getElementById("send");
const clearBtn = document.getElementById("clear");
const messages = document.getElementById("messages");
// const status   = document.getElementById("status");
const welcome  = document.getElementById("welcome");

// History: only user/assistant (the system prompt lives on the backend)
const history = [];

function addMessage(text, cls) {
  const el = document.createElement("div");
  el.className = "msg " + cls;
  el.textContent = text;
  messages.appendChild(el);
  messages.scrollTop = messages.scrollHeight;
  return el;
}

function addTyping() {
  const el = document.createElement("div");
  el.className = "msg bot typing";
  el.innerHTML = "<span></span><span></span><span></span>";
  messages.appendChild(el);
  messages.scrollTop = messages.scrollHeight;
  return el;
}

/* ------------------------------------------------------------
   Typewriter: writes the text letter by letter
   - Returns a Promise that resolves when finished
   - Respects prefers-reduced-motion (accessibility)
   - Speed adapted to the response length
------------------------------------------------------------ */
function typeWriter(el, text) {
  return new Promise((resolve) => {
    // Respect the user's reduced-motion preference
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      el.textContent = text;
      resolve();
      return;
    }

    const total = text.length;
    // 2× faster: 9ms on short texts, 3ms on long ones. Floor of 2ms.
    const delay = Math.max(2, Math.min(9, Math.floor(7000 / total)));

    let i = 0;
    el.textContent = "";

    const tick = () => {
      if (i >= total) {
        // Ensure the full text is displayed, then resolve
        el.textContent = text;
        resolve();
        return;
      }

      el.textContent += text[i++];

      // Smooth auto-scroll while typing
      messages.scrollTop = messages.scrollHeight;

      setTimeout(tick, delay);
    };

    tick();
  });
}

function setLoading(loading) {
  input.disabled   = loading;
  sendBtn.disabled = loading;
  // status.textContent = loading ? "thinking..." : "online";
  if (!loading) input.focus();
}

// ---- Suggestion card clicks ----
document.querySelectorAll(".suggestion").forEach((btn) => {
  btn.addEventListener("click", () => {
    input.value = btn.dataset.prompt || "";
    input.focus();
    form.requestSubmit();
  });
});

// ---- Submit ----
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = input.value.trim();
  if (!message) return;

  // Hide the welcome screen on the first message
  welcome.hidden = true;

  addMessage(message, "user");
  input.value = "";
  setLoading(true);

  const typing = addTyping();

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history }),
    });

    typing.remove();

    if (!res.ok) {
      let detalhe = "HTTP " + res.status;
      try { detalhe = (await res.json()).error || detalhe; } catch {}
      addMessage("Error: " + detalhe, "error");
    } else {
      const data = await res.json();
      const answer = data.answer || "(empty response)";

      // Create an empty bubble and animate the text inside it
      const bubble = addMessage("", "bot");
      await typeWriter(bubble, answer);

      // Only write to history AFTER the animation finishes
      history.push({ role: "user",      content: message });
      history.push({ role: "assistant", content: answer });
    }
  } catch (err) {
    typing.remove();
    addMessage("Network failure: " + err.message, "error");
  } finally {
    setLoading(false);
  }
});

// ---- Clear ----
clearBtn.addEventListener("click", () => {
  history.length = 0;

  // Remove ONLY the messages, keeping the welcome screen in the DOM
  messages.querySelectorAll(".msg").forEach((el) => el.remove());

  // Show the welcome screen again
  welcome.hidden = false;
  input.focus();
});

input.focus();
