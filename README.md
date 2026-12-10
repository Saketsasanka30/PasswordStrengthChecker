# Cyber Password Analyzer

Think of a password like the **secret key to your clubhouse**. If your key is just `"1234"` or `"password"`, anyone can guess it in two seconds and walk right in!

**Cyber Password Analyzer** is a simple, safe web tool that checks how strong your key is, warns you if burglars already know it, and can even invent a super-strong random key for you.

---

## What It Does (In Simple Words)

1. **Strength Meter (How Tough Is Your Lock?)**
   As you type, a 4-bar meter grades your password from **Weak** to **Very Strong** and guesses how long it would take a fast computer to crack it (from *Instant* to *Trillions of years*).

2. **Checklist (The 4 Golden Rules)**
   It checks if your password has:
   - At least **8 characters** (longer = much safer!)
   - At least **1 UPPERCASE** letter (`A–Z`)
   - At least **1 number** (`0–9`)
   - At least **1 special symbol** (`! @ # $ % ...`)

3. **Leaked Password Watchlist (The "Do Not Use" List)**
   Hackers keep lists of the most common passwords people use (like `password`, `qwerty`, `123456`, `admin`). If you type one of those, a red alert pops up right away telling you not to use it.

4. **Strong Password Maker (The Random Key Machine)**
   Don't want to think up a password? Pick how long you want it (8 to 32 characters) and click **Generate Strong Password**. Your browser uses built-in cryptographic randomness (`crypto.getRandomValues`) to build an unguessable password for you.

5. **Copy Button & Session Activity Log**
   Copy your password in one click and see a small timeline of checks made during your visit.

---

## Is My Password Safe Here?

**Yes!** Nothing you type ever leaves your computer or phone.
There is no database, no sign-in, and no password sent over the internet—every check happens right inside your own web browser.

---

## What Each File Does

| File | What It's For (ELI5) |
| :--- | :--- |
| `index.html` | The skeleton of the page — the boxes, buttons, and labels you see. |
| `style.css` | The paint and outfit — colors, fonts, spacing, and mobile layout. |
| `script.js` | The brain — checks your password rules, guesses crack time, and builds strong random passwords. |
| `server.js` | A tiny local delivery helper that hands the webpage to your browser on port `3000`. |
| `package.json` | The project's shopping list — tells Node.js what tools it needs (`express`) and how to start. |

---

## How to Run It Yourself

If you want to run this on your own computer (with [Node.js](https://nodejs.org/) installed):

1. **Install the helper library (`express`)**:
   ```bash
   npm install
   ```
2. **Start the app**:
   ```bash
   npm run dev
   ```
3. **Open your browser** and go to:
   ```text
   http://localhost:3000
   ```
