# plan.md: HOW we will build it

## Files
- `index.html`: the page structure only (header + `<section class="card">` blocks for customers, add udhaar, receive payment, add customer; area for messages; list to show customers and balances). Links `styles.css` in `<head>`. Loads scripts with normal `<script>` tags (not `type="module"`) in order: `logic.js`, then `ui.js`.
- `logic.js`: rules and data logic only. Exposes `createKhata(savedData)` which returns the required API. No DOM access, no `localStorage`, no alerts. All validation and balance calculations live here.
- `ui.js`: connects the page to `logic.js`. Reads form values, calls khata functions, shows clear success/error messages, renders customer balances, and saves/loads data with `localStorage`. Handles the "balance is 0" user message in the UI (not by changing `getBalance` return type).
- `styles.css`: new file, all look-and-feel only (tokens, layout, cards, status chip, responsive breakpoints). Linked from `index.html` in `<head>`; no HTML/CSS framework and no downloaded fonts.
- `tests.html` / `tests.js` / `test-tool.js`: existing test files. Do not rename or change behavior; do not alter given tests T1-T8.

## UI restyle (Task 9, HTML/CSS only)
- Look: warm paper + teal. `index.html` is restructured but every id used by `ui.js` stays exactly the same.
- `styles.css` tokens: `--paper #faf7f0`, `--card #fff`, `--ink #2b2620`, `--muted #6b6459`, `--line #e6dfd2`, `--accent #0f766e` (hover `#115e56`), `--ok-bg #e7f4ec` / `--ok-text #14532d`, `--err-bg #fdecea` / `--err-text #991b1b`, radius 12px, soft shadow, spacing scale.
- System font stack only (`system-ui`, `"Segoe UI"`, …). Container `min(100% - 2rem, 1100px)` centred; paper feel from background and card borders only.
- Controls: full width on mobile, `min-height: 44px`, `font-size: 1rem` (stops iOS zoom). Teal primary buttons with a darker hover.
- `#message`: fixed bottom-centre status chip, `:empty { display: none }`, `pointer-events: none`, role set in HTML. It stays on screen after a submit (feedback is never missed on a long mobile page) and persists until the next action, because clearing it needs JS and the restyle is HTML/CSS only. `body` gets bottom padding so it never covers the last control.
- `#customers`: `list-style: none`, grid `repeat(auto-fill, minmax(240px, 1fr))`, card borders/radius, `overflow-wrap: anywhere` so long names fold instead of scrolling.
- Accessibility: `:focus-visible` 3px teal ring; `@media (prefers-reduced-motion: reduce)` disables transitions.
- Breakpoints: 320+ base; ≥600px forms 2-up; ≥960px Add udhaar + Receive payment side by side, Add customer fields in one row, customer cards 3-up.
- `index.html` layout: each block in a `<section class="card">` with its `<h2>`, order Customers → Add udhaar → Receive payment → Add customer, plus a small header (title + one-line subtitle). `#message` stays in the header region in the DOM and is positioned by CSS. Scripts stay normal tags in order `logic.js`, then `ui.js`.
- Known limit (accepted): `renderCustomers()` writes one text string per row, so a customer card is styled as one line — `Ahmed (0300-1) | limit Rs 5000 | balance Rs 1500` — and balance/limit cannot be split or coloured differently without changing `ui.js`.
- Unchanged: `ui.js`, `logic.js`, `tests.html`, `tests.js`, `test-tool.js` and all rules R1-R7.

## Data
- Saved under a single `localStorage` key (e.g. `miniKhataData`).
- `getData()` returns the full state to save; `createKhata(savedData)` restores it.
- Shape (plain JSON-safe object):
  ```js
  {
    customers: [
      {
        name: "Ahmed",
        phone: "0300-1",
        limit: 5000,
        transactions: [
          { type: "udhaar", amount: 1500, date: "2026-12-01" },
          { type: "payment", amount: 500, date: "2026-12-02" }
        ]
      }
    ]
  }
  ```
- Balance is not stored separately; it is computed as `total udhaar - total payments` (R3).

## Functions
(Each follows the rule numbers noted. All "add" functions return `{ ok: true }` on success or `{ ok: false, error: "clear message" }` on refusal; on refusal data stays unchanged.)

- `createKhata(savedData)` (R7 support): creates/loads khata state. Returns the API below.
- `addCustomer({ name, phone, limit })` (R1, R2/R1 amount rule for limit, R6):
  - Validates required fields (name, phone, limit present/non-empty).
  - Validates name is alphabetic text (allowing spaces between words) per spec edge case; trims input.
  - Validates phone is exactly 4 digits, a dash, then 1 digit (`^\d{4}-\d$`, e.g. `0300-1`). Confirmed with the client; accepts the test values `0300-1` and `0300-2`.
  - Validates limit is a whole rupee number > 0 (integer, not 0/negative/decimal).
  - Refuses duplicate phone (R1).
  - On success stores customer with empty transactions.
- `addUdhaar(phone, amount, date)` (R2, R3, R4, R6):
  - Validates customer exists.
  - Validates amount is whole rupee integer > 0.
  - Computes new balance = current balance + amount; refuses if new balance > limit (exactly equal allowed) (R4).
  - On success records udhaar transaction.
- `addPayment(phone, amount, date)` (R2, R3, R5, R6):
  - Validates customer exists.
  - Validates amount is whole rupee integer > 0.
  - Refuses if amount > current balance (R5).
  - On success records payment transaction.
- `getBalance(phone)` (R3): returns numeric balance (`total udhaar - total payments`). Returns `0` for a customer with no transactions. (UI will show "no balance" message when balance is 0 per spec edge case, so the function keeps the numeric contract required by tests/AGENTS.)
- `getData()` (R7): returns a deep-copy/plain snapshot of state for saving.

## How we will test
- Run `tests.html` in a browser (open file) to execute T1-T8 via `test-tool.js`; all 8 must pass.
- Manual UI checks after each task:
  - Add customer, add udhaar, receive payment, see balances update.
  - Try invalid cases from spec edge cases and confirm clear error message and unchanged data/balance.
  - Refresh page and confirm data is still there (R7 / localStorage).
- UI checks (Task 9):
  - Widths 320 / 375 / 768 / 1024 / 1440: no horizontal scroll, text readable, all buttons at least 44px tall.
  - Messages (success and error) appear in the status chip and stay readable on a small screen.
  - Tab through the page: focus ring is always visible.
  - Refresh keeps data and layout; `git status` shows only `index.html` and `styles.css` (plus the doc lines).
- Do not add or change T1-T8. (Own tests may be added later only if requested, after the client change.)
- Keep `logic.js` free of DOM/localStorage so tests can run by loading `logic.js` alone.
