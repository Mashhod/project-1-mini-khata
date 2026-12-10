# plan.md: HOW we will build it

## Files
- `index.html`: the page structure only (forms/inputs for add customer, add udhaar, add payment; area for messages; list/table to show customers and balances). Loads scripts with normal `<script>` tags (not `type="module"`) in order: `logic.js`, then `ui.js`.
- `logic.js`: rules and data logic only. Exposes `createKhata(savedData)` which returns the required API. No DOM access, no `localStorage`, no alerts. All validation and balance calculations live here.
- `ui.js`: connects the page to `logic.js`. Reads form values, calls khata functions, shows clear success/error messages, renders customer balances, and saves/loads data with `localStorage`. Handles the "balance is 0" user message in the UI (not by changing `getBalance` return type).
- `tests.html` / `tests.js` / `test-tool.js`: existing test files. Do not rename or change behavior; do not alter given tests T1-T8.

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
  - Validates phone is numeric/expected format (spec notes `0300-1` format; must accept test value `0300-1` and `0300-2`). **Open question:** spec says "format and length `0300-1`" which is ambiguous; plan assumes phone must be a non-empty string matching the project’s accepted format and must accept the test format (`0300-1`).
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
- Do not add or change T1-T8. (Own tests may be added later only if requested, after the client change.)
- Keep `logic.js` free of DOM/localStorage so tests can run by loading `logic.js` alone.
