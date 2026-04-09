// Update this if your backend runs on a different host or port.
const API_BASE_URL = "http://localhost:8080";

const BUTTON_ID = "sea-ai-reply-button";
const MODAL_ID = "sea-tone-modal";
const DEBUG_BADGE_ID = "sea-debug-badge";
const DEBUG = false;

function createButton() {
  const button = document.createElement("button");
  button.id = BUTTON_ID;
  button.textContent = "AI Reply";
  // Gmail-like pill styling
  button.style.marginLeft = "8px";
  button.style.padding = "0 16px";
  button.style.height = "36px";
  button.style.border = "none";
  button.style.borderRadius = "18px";
  button.style.background = "#1a73e8";
  button.style.color = "#fff";
  button.style.cursor = "pointer";
  button.style.fontSize = "14px";
  button.style.fontWeight = "600";
  button.style.display = "inline-flex";
  button.style.alignItems = "center";
  button.style.gap = "6px";

  button.addEventListener("click", openToneModal);
  return button;
}

function isOutlook() {
  return window.location.hostname.includes("outlook.office.com");
}

function isGmail() {
  return window.location.hostname.includes("mail.google.com");
}

function logDebug(message) {
  if (!DEBUG) return;
  console.log(`[SEA] ${message}`);
}

function showDebugBadge(text) {
  if (!DEBUG || !isGmail()) return;
  if (document.getElementById(DEBUG_BADGE_ID)) return;

  const badge = document.createElement("div");
  badge.id = DEBUG_BADGE_ID;
  badge.textContent = text;
  badge.style.position = "fixed";
  badge.style.right = "12px";
  badge.style.bottom = "12px";
  badge.style.background = "#111827";
  badge.style.color = "#fff";
  badge.style.padding = "6px 10px";
  badge.style.borderRadius = "999px";
  badge.style.fontSize = "11px";
  badge.style.zIndex = "9999";
  badge.style.opacity = "0.8";

  document.body.appendChild(badge);
}

// Outlook uses contenteditable divs for the reply box.
function findComposeBoxOutlook() {
  return document.querySelector("div[contenteditable='true'][role='textbox']");
}

function findToolbarOutlook() {
  return document.querySelector("div[role='toolbar']");
}

function findEmailBodyTextOutlook() {
  // Try common Outlook message body containers. If these change, update selectors.
  const main = document.querySelector("div[role='main']");
  if (!main) return "";

  const candidates = main.querySelectorAll(
    "div[aria-label='Message body'], div[data-test-id='message-body'], div[role='document']"
  );
  let best = "";
  candidates.forEach((el) => {
    const text = el.innerText || "";
    if (text.length > best.length) {
      best = text;
    }
  });

  return best.trim();
}

// Gmail uses a contenteditable div with role="textbox".
function findComposeBoxGmail() {
  const active = document.activeElement;
  if (
    active &&
    active.getAttribute &&
    active.getAttribute("role") === "textbox" &&
    active.isContentEditable
  ) {
    return active;
  }
  return document.querySelector("div[role='textbox'][contenteditable='true']");
}

function isVisible(el) {
  if (!el) return false;
  const rects = el.getClientRects();
  return rects.length > 0 && el.offsetParent !== null;
}

function findToolbarGmail() {
  // Try to scope toolbar to the active compose/reply box.
  const composeBox = findComposeBoxGmail();
  if (!composeBox) return null;

  // Find the nearest container (compose dialog or inline reply area).
  const container =
    composeBox.closest("div[role='dialog']") ||
    composeBox.closest("form") ||
    composeBox.closest("div[aria-label]") ||
    document;

  const toolbars = container.querySelectorAll("div[role='toolbar']");
  for (const tb of toolbars) {
    if (isVisible(tb)) return tb;
  }

  return null;
}

function findEmailBodyTextGmail() {
  // Gmail open message body container.
  const body = document.querySelector("div.a3s.aiL");
  if (!body) return "";
  return (body.innerText || "").trim();
}

function findComposeBox() {
  return isGmail() ? findComposeBoxGmail() : findComposeBoxOutlook();
}

function findToolbar() {
  return isGmail() ? findToolbarGmail() : findToolbarOutlook();
}

function findEmailBodyText() {
  return isGmail() ? findEmailBodyTextGmail() : findEmailBodyTextOutlook();
}

function findGmailSendButton() {
  const composeBox = findComposeBoxGmail();
  if (!composeBox) {
    logDebug("Compose box not found yet.");
    return null;
  }

  const container =
    composeBox.closest("div[role='dialog']") ||
    composeBox.closest("form") ||
    composeBox.closest("div[aria-label]") ||
    document;

  const selectors = [
    "div[command='send']",
    "div[role='button'][aria-label^='Send']",
    "div[role='button'][aria-label*='Send']",
    "div[role='button'][data-tooltip^='Send']",
    "div[role='button'][data-tooltip*='Send']",
    "span[role='button'][aria-label^='Send']",
    "span[role='button'][data-tooltip^='Send']",
    "div.T-I.J-J5-Ji.aoO", // common Gmail Send button class
    "div.T-I.J-J5-Ji.aoO.T-I-atl" // alternate send button class
  ];

  for (const sel of selectors) {
    const btn = container.querySelector(sel);
    if (btn && isVisible(btn)) return btn;
  }

  // Try global search as a fallback (Gmail can render toolbar outside container).
  for (const sel of selectors) {
    const btn = document.querySelector(sel);
    if (btn && isVisible(btn)) return btn;
  }

  // Fallback: search all role=button candidates and match text.
  const candidates = container.querySelectorAll("div[role='button'], span[role='button']");
  for (const btn of candidates) {
    const label = (btn.getAttribute("aria-label") || "").toLowerCase();
    const tooltip = (btn.getAttribute("data-tooltip") || "").toLowerCase();
    const text = (btn.innerText || "").toLowerCase();
    if (label.includes("send") || tooltip.includes("send") || text === "send") {
      return btn;
    }
  }

  return null;
}

function findGmailSendContainer() {
  const composeBox = findComposeBoxGmail();
  if (!composeBox) return null;
  const container =
    composeBox.closest("div[role='dialog']") ||
    composeBox.closest("form") ||
    composeBox.closest("div[aria-label]") ||
    document;

  // Gmail send area often has class btC in compose window.
  const sendBar = container.querySelector("div.btC");
  if (sendBar && isVisible(sendBar)) return sendBar;

  return null;
}

function buildToneModal() {
  const overlay = document.createElement("div");
  overlay.id = MODAL_ID;
  overlay.style.position = "fixed";
  overlay.style.inset = "0";
  overlay.style.background = "rgba(0,0,0,0.3)";
  overlay.style.zIndex = "9999";
  overlay.style.display = "flex";
  overlay.style.alignItems = "center";
  overlay.style.justifyContent = "center";

  const card = document.createElement("div");
  card.style.background = "#fff";
  card.style.padding = "16px";
  card.style.borderRadius = "10px";
  card.style.width = "260px";
  card.style.boxShadow = "0 10px 20px rgba(0,0,0,0.15)";

  const title = document.createElement("div");
  title.textContent = "Choose tone";
  title.style.fontWeight = "600";
  title.style.marginBottom = "8px";

  const select = document.createElement("select");
  select.style.width = "100%";
  select.style.padding = "8px";
  select.style.borderRadius = "6px";
  select.style.border = "1px solid #d1d5db";

  const tones = ["professional", "casual", "friendly"];
  tones.forEach((tone) => {
    const option = document.createElement("option");
    option.value = tone;
    option.textContent = tone.charAt(0).toUpperCase() + tone.slice(1);
    select.appendChild(option);
  });

  const actions = document.createElement("div");
  actions.style.display = "flex";
  actions.style.gap = "8px";
  actions.style.marginTop = "12px";

  const cancelBtn = document.createElement("button");
  cancelBtn.textContent = "Cancel";
  cancelBtn.style.flex = "1";
  cancelBtn.style.padding = "8px";
  cancelBtn.style.borderRadius = "6px";
  cancelBtn.style.border = "1px solid #d1d5db";
  cancelBtn.style.background = "#f3f4f6";

  const generateBtn = document.createElement("button");
  generateBtn.textContent = "Generate";
  generateBtn.style.flex = "1";
  generateBtn.style.padding = "8px";
  generateBtn.style.borderRadius = "6px";
  generateBtn.style.border = "1px solid #2563eb";
  generateBtn.style.background = "#2563eb";
  generateBtn.style.color = "#fff";

  cancelBtn.addEventListener("click", () => closeToneModal());
  generateBtn.addEventListener("click", () => {
    const tone = select.value;
    closeToneModal();
    onAiReplyClick(tone);
  });

  actions.appendChild(cancelBtn);
  actions.appendChild(generateBtn);

  card.appendChild(title);
  card.appendChild(select);
  card.appendChild(actions);
  overlay.appendChild(card);

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeToneModal();
  });

  return overlay;
}

function openToneModal() {
  if (document.getElementById(MODAL_ID)) return;
  document.body.appendChild(buildToneModal());
}

function closeToneModal() {
  const existing = document.getElementById(MODAL_ID);
  if (existing) existing.remove();
}

async function onAiReplyClick(tone) {
  const composeBox = findComposeBox();
  if (!composeBox) {
    alert("Could not find the compose box.");
    return;
  }

  const emailContent = findEmailBodyText();
  if (!emailContent) {
    alert("Could not find the email content to reply to.");
    return;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/email/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emailContent, tone })
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Failed to generate reply.");
    }

    const data = await res.json();
    const reply = data.reply || "";

    composeBox.focus();
    composeBox.innerText = reply;
    composeBox.dispatchEvent(new Event("input", { bubbles: true }));
  } catch (err) {
    alert(err.message);
  }
}

function injectButtonIfNeeded() {
  if (document.getElementById(BUTTON_ID)) return;

  const button = createButton();

  if (isGmail()) {
    showDebugBadge("SEA active");
    const sendBtn = findGmailSendButton();
    if (sendBtn) {
      sendBtn.insertAdjacentElement("afterend", button);
      logDebug("AI Reply button injected next to Send.");
      return;
    }

    const sendContainer = findGmailSendContainer();
    if (sendContainer) {
      sendContainer.appendChild(button);
      logDebug("AI Reply button injected into send container.");
      return;
    }

    logDebug("Send button not found yet.");
    return;
  }

  const toolbar = findToolbar();
  if (!toolbar) return;
  toolbar.appendChild(button);
}

const observer = new MutationObserver(() => {
  injectButtonIfNeeded();
});

observer.observe(document.body, { childList: true, subtree: true });

injectButtonIfNeeded();
