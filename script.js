const passwordInput = document.getElementById("password");
const strengthBar = document.getElementById("strengthBar");
const strengthLabel = document.getElementById("strengthLabel");
const crackTime = document.getElementById("crackTime");
const charCount = document.getElementById("charCount");
const entropyBitsEl = document.getElementById("entropyBits");
const breachAlert = document.getElementById("breachAlert");
const consoleLog = document.getElementById("console");
const togglePassword = document.getElementById("togglePassword");
const eyeOpenIcon = document.getElementById("eyeOpenIcon");
const eyeClosedIcon = document.getElementById("eyeClosedIcon");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const copyBtnText = document.getElementById("copyBtnText");
const suggestBtn = document.getElementById("suggestBtn");
const headerGenerateBtn = document.getElementById("headerGenerateBtn");
const clearLogBtn = document.getElementById("clearLogBtn");
const inlineNotice = document.getElementById("inlineNotice");

// Requirements
const lengthReq = document.getElementById("lengthReq");
const upperReq = document.getElementById("upperReq");
const numReq = document.getElementById("numReq");
const specialReq = document.getElementById("specialReq");

// Generator controls
const lengthSlider = document.getElementById("lengthSlider");
const lengthValue = document.getElementById("lengthValue");
const optUpper = document.getElementById("optUpper");
const optLower = document.getElementById("optLower");
const optNumbers = document.getElementById("optNumbers");
const optSymbols = document.getElementById("optSymbols");

// Common breached passwords list
const leakedPasswords = new Set([
  "123456",
  "12345678",
  "123456789",
  "1234567890",
  "password",
  "password1",
  "qwerty",
  "qwerty123",
  "iloveyou",
  "admin",
  "welcome",
  "dragon",
  "football",
  "letmein",
  "monkey",
  "abc123",
  "000000",
  "passw0rd",
  "admin123"
]);

let lastLoggedSignature = "";
let noticeTimer = null;

function formatTimeNow() {
  const now = new Date();
  return now.toLocaleTimeString([], {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
}

function logMessage(message, isAlert = false) {
  const entry = document.createElement("div");
  entry.className = isAlert ? "log-entry is-alert" : "log-entry";

  const timeSpan = document.createElement("span");
  timeSpan.className = "log-time";
  timeSpan.textContent = formatTimeNow();

  const textSpan = document.createElement("span");
  textSpan.className = "log-text";
  textSpan.textContent = message;

  entry.appendChild(timeSpan);
  entry.appendChild(textSpan);
  consoleLog.appendChild(entry);

  while (consoleLog.children.length > 50) {
    consoleLog.removeChild(consoleLog.firstChild);
  }
  consoleLog.scrollTop = consoleLog.scrollHeight;
}

function showNotice(message, type = "neutral") {
  inlineNotice.textContent = message;
  inlineNotice.className = "inline-notice";
  if (type === "error") inlineNotice.classList.add("is-error");
  if (type === "success") inlineNotice.classList.add("is-success");

  if (noticeTimer) clearTimeout(noticeTimer);
  if (message) {
    noticeTimer = setTimeout(() => {
      inlineNotice.textContent = "";
      inlineNotice.className = "inline-notice";
    }, 3500);
  }
}

function calculateEntropy(password) {
  if (!password) return 0;
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) pool += 32;
  if (pool === 0) return 0;
  return Math.round(password.length * Math.log2(pool));
}

function formatCrackTime(entropyBits) {
  if (entropyBits <= 0) return "--";
  // Assume 10^10 offline guesses per second (high-end cracking rig)
  const guessesPerSecond = 1e10;
  const seconds = Math.pow(2, entropyBits) / (2 * guessesPerSecond);

  if (seconds < 1) return "Instant";
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 2592000) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 31536000) return `${Math.round(seconds / 2592000)} months`;

  const years = seconds / 31536000;
  if (years < 100) return `${Math.round(years)} years`;
  if (years < 1e6) return `${Math.round(years / 100)} centuries`;
  if (years < 1e9) return `${(years / 1e6).toFixed(1)} million years`;
  if (years < 1e12) return `${(years / 1e9).toFixed(1)} billion years`;
  return "Trillions of years";
}

function updateRequirement(element, passed) {
  if (passed) {
    element.classList.add("met");
  } else {
    element.classList.remove("met");
  }
}

function evaluatePassword() {
  const password = passwordInput.value;
  const len = password.length;
  const entropy = calculateEntropy(password);

  clearBtn.hidden = len === 0;
  charCount.textContent = `${len} ${len === 1 ? "character" : "characters"}`;
  entropyBitsEl.textContent = `${entropy} bits entropy`;

  const hasLength = len >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasNum = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  updateRequirement(lengthReq, hasLength);
  updateRequirement(upperReq, hasUpper);
  updateRequirement(numReq, hasNum);
  updateRequirement(specialReq, hasSpecial);

  if (len === 0) {
    strengthBar.removeAttribute("data-level");
    strengthBar.setAttribute("aria-valuenow", "0");
    strengthLabel.textContent = "Awaiting input";
    strengthLabel.className = "strength-verdict state-idle";
    crackTime.textContent = "Estimated crack time: --";
    breachAlert.hidden = true;
    lastLoggedSignature = "";
    return;
  }

  const isBreached = leakedPasswords.has(password.toLowerCase());
  if (isBreached) {
    breachAlert.hidden = false;
    strengthBar.setAttribute("data-level", "breached");
    strengthBar.setAttribute("aria-valuenow", "1");
    strengthLabel.textContent = "Compromised";
    strengthLabel.className = "strength-verdict state-breached";
    crackTime.textContent = "Estimated crack time: Immediate (leaked)";

    const sig = `breached:${password.toLowerCase()}`;
    if (lastLoggedSignature !== sig) {
      logMessage("Alert: Entered password matches a known data breach list.", true);
      lastLoggedSignature = sig;
    }
    return;
  }

  breachAlert.hidden = true;
  const criteriaMet = [hasLength, hasUpper, hasNum, hasSpecial].filter(Boolean).length;

  let levelKey = "weak";
  let levelScore = 1;
  let labelText = "Weak";

  if (criteriaMet === 4 && len >= 12 && entropy >= 65) {
    levelKey = "very-strong";
    levelScore = 4;
    labelText = "Very Strong";
  } else if (criteriaMet >= 3 && len >= 8 && entropy >= 45) {
    levelKey = "strong";
    levelScore = 3;
    labelText = "Strong";
  } else if (criteriaMet >= 2 && len >= 6) {
    levelKey = "fair";
    levelScore = 2;
    labelText = "Fair";
  }

  const crackEstimate = formatCrackTime(entropy);
  strengthBar.setAttribute("data-level", levelKey);
  strengthBar.setAttribute("aria-valuenow", String(levelScore));
  strengthLabel.textContent = labelText;
  strengthLabel.className = `strength-verdict state-${levelKey}`;
  crackTime.textContent = `Estimated crack time: ${crackEstimate}`;

  const sig = `${levelKey}:${len}:${criteriaMet}`;
  if (lastLoggedSignature !== sig) {
    logMessage(`Evaluated ${len}-char password: ${labelText} (${crackEstimate}).`);
    lastLoggedSignature = sig;
  }
}

function secureRandomIndex(max) {
  const array = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let rand;
  do {
    window.crypto.getRandomValues(array);
    rand = array[0];
  } while (rand >= limit);
  return rand % max;
}

function generateStrongPassword() {
  const pools = [];
  if (optUpper.checked) pools.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  if (optLower.checked) pools.push("abcdefghijklmnopqrstuvwxyz");
  if (optNumbers.checked) pools.push("0123456789");
  if (optSymbols.checked) pools.push("!@#$%^&*()-_=+[]{}?");

  if (pools.length === 0) {
    optLower.checked = true;
    pools.push("abcdefghijklmnopqrstuvwxyz");
    showNotice("Enabled lowercase characters so a password can be generated.");
  }

  const targetLength = Number(lengthSlider.value) || 16;
  const combined = pools.join("");
  const chars = [];

  // Guarantee at least one character from each selected pool
  for (let i = 0; i < pools.length && chars.length < targetLength; i++) {
    const pool = pools[i];
    chars.push(pool.charAt(secureRandomIndex(pool.length)));
  }

  while (chars.length < targetLength) {
    chars.push(combined.charAt(secureRandomIndex(combined.length)));
  }

  // Fisher-Yates shuffle using crypto RNG
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomIndex(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  passwordInput.value = chars.join("");
  evaluatePassword();
  showNotice(`Generated ${targetLength}-character password.`, "success");
  logMessage(`Generated new ${targetLength}-character password.`);
}

// Event Listeners
passwordInput.addEventListener("input", evaluatePassword);

togglePassword.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePassword.setAttribute("aria-pressed", String(isHidden));
  togglePassword.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  togglePassword.title = isHidden ? "Hide password" : "Show password";
  eyeOpenIcon.hidden = isHidden;
  eyeClosedIcon.hidden = !isHidden;
});

clearBtn.addEventListener("click", () => {
  passwordInput.value = "";
  evaluatePassword();
  showNotice("");
  passwordInput.focus();
});

copyBtn.addEventListener("click", async () => {
  if (!passwordInput.value) {
    showNotice("Enter or generate a password first.", "error");
    passwordInput.focus();
    return;
  }

  try {
    await navigator.clipboard.writeText(passwordInput.value);
    copyBtnText.textContent = "Copied";
    showNotice("Password copied to clipboard.", "success");
    logMessage("Password copied to clipboard.");
    setTimeout(() => {
      copyBtnText.textContent = "Copy Password";
    }, 1800);
  } catch {
    showNotice("Clipboard access blocked in this browser context.", "error");
  }
});

suggestBtn.addEventListener("click", generateStrongPassword);
headerGenerateBtn.addEventListener("click", () => {
  generateStrongPassword();
  document.getElementById("analyzer").scrollIntoView({ behavior: "smooth" });
});

lengthSlider.addEventListener("input", () => {
  lengthValue.textContent = `${lengthSlider.value} chars`;
});

const optionCheckboxes = [optUpper, optLower, optNumbers, optSymbols];
optionCheckboxes.forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    const anyChecked = optionCheckboxes.some((cb) => cb.checked);
    if (!anyChecked) {
      checkbox.checked = true;
      showNotice("At least one character type must remain selected.", "error");
    }
  });
});

clearLogBtn.addEventListener("click", () => {
  consoleLog.innerHTML = "";
  lastLoggedSignature = "";
  logMessage("Session log cleared.");
});
