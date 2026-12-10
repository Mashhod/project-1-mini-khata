# tasks.md: small steps in order

Write 5 to 8 tasks. Each one needs its rule numbers and a check.

- [ ] Task 1 (R1, R3, R6): Create `logic.js` with `createKhata(savedData)` and the required API shape. Implement `addCustomer({ name, phone, limit })` to store valid customers and refuse missing/invalid fields or duplicate phone with `{ ok:false, error }` (no data change on refusal). Implement `getBalance(phone)` to return numeric `total udhaar - total payments` (0 when none). Check: in browser console/tests harness, `createKhata()` exposes the named functions; adding a valid customer is accepted; duplicate phone is refused (matches T3 setup); `getBalance` returns 0 for a new customer.

- [ ] Task 2 (R2, R3, R4, R6): Implement `addUdhaar(phone, amount, date)` with whole-rupee > 0 validation, customer lookup, limit check (`balance + amount <= limit`, exact limit allowed), and transaction recording. On any refusal, balance/data unchanged. Check: T1, T4, T5, T6 pass.

- [ ] Task 3 (R2, R3, R5, R6): Implement `addPayment(phone, amount, date)` with whole-rupee > 0 validation, customer lookup, and refusal when payment > current balance. On refusal, balance/data unchanged. Check: T2 and T7 pass.

- [ ] Task 4 (R3, R1): Confirm separate-customer balances and data access. Implement `getData()` to return a save-ready snapshot of state (customers + transactions) and ensure `createKhata(savedData)` restores it correctly. Check: T8 passes; all given tests T1-T8 pass in `tests.html`.

- [ ] Task 5 (R7, R6): Create `ui.js` and wire `index.html` for saving/loading with `localStorage` (key like `miniKhataData`). On load, restore khata via `createKhata(savedData)`; after every accepted change, save `getData()` and re-render. Show clear error messages for refused actions without changing shown data. Check: add data, refresh page, data is still there; an invalid action shows a message and existing balances remain the same.

- [ ] Task 6 (R1, R2, R3, R4, R5, R6): Build the `index.html` form/UI for "Add customer" (name, phone, limit) and the customer list showing each customer's balance separately. Connect form submit to `addCustomer`, display success/error, and render balances (when balance is 0, show a "no balance" message in UI). Check: can add a customer from the page; duplicate/invalid input shows clear message; balances display per customer.

- [ ] Task 7 (R2, R3, R4, R5, R6, R7): Add UI controls for "Add udhaar" and "Receive payment" (select/enter customer phone, amount, date) and connect to logic. After accepted action update balance and save; after refusal show message and keep data unchanged. Check: can record udhaar/payment from page; over-limit udhaar and over-balance payment are refused with clear messages; refresh keeps updated balances.

- [ ] Task 8 (R1-R7): Final verification pass. Confirm no extra features (no login/online payment/SMS), no changes to `test-tool.js`/`tests.html`/T1-T8, scripts loaded as normal tags (not modules), and `logic.js` has no DOM/localStorage. Check: T1-T8 all pass in `tests.html`; manual edge-case checks from spec pass (empty fields, duplicate phone, non-whole/0/negative amounts, over-limit, over-payment, refresh persistence). 
