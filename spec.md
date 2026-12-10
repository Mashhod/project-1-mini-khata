# spec.md: WHAT we are building


## Goal
(What problem does this solve, and for whom?)
Built for a shopkeeper in Karachi so they can digitally track customer credit (`udhaar`) and payments in a web app instead of tracking them manually on paper.

## Features
- The shopkeeper enters a customer's name, phone number, and credit (`udhaar`) limit.
- When a customer buys items on credit (`udhaar`), the shopkeeper selects that customer and enters the credit amount, which gets added to their balance.
- When a customer repays money, the shopkeeper enters the returned amount as a payment, which is subtracted from their total credit balance.
- Each customer's remaining balance (`balance = total udhaar - total payments`) is shown separately.

## Rules
(Use the same numbers as client-brief.md.)
- R1: For every customer, name, phone number, and credit (`udhaar`) limit in whole rupees (whole numbers) are required; two customers cannot be created with the same phone number.
- R2: Credit (`udhaar`) and payment amounts must be in whole rupees (whole numbers) and greater than 0. 0 or negative numbers are not allowed.
- R3: Each customer has their own separate balance calculated using the formula `Balance = Total Udhaar - Total Payments`.
- R4: When giving new credit (`udhaar`), a customer's total balance cannot exceed their set limit; reaching exact equality with the limit is allowed.
- R5: The amount a customer repays must not exceed their current balance.
- R6: If an entry is invalid and the system rejects it, existing data/balance must remain unchanged and a clear error message must be shown.
- R7: Data must remain saved even after a page refresh.

## Edge cases
(What can go wrong? What should the app do then?)
- The shopkeeper might leave one, two, or all of the customer name, phone number, or credit limit fields empty, in which case a required field message should be shown.
- The shopkeeper might try to add two customers with the same phone number, which must be blocked and show an "already exists" message.
- A user might enter an amount that is not in whole rupees (not a whole number), in which case an "invalid amount" message should be shown.
- A customer's total balance might exceed the limit set by the shopkeeper, in which case a limit message should be shown.
- The amount a customer is repaying might be greater than their current balance, in which case an "invalid amount" message should be shown.
- Someone might enter empty spaces or special characters in the name field; it should accept only alphabetic text, and if anything else is entered, show an "invalid field" message.
- The shopkeeper might enter phone number or amount in another data type, but the fields should accept only numeric data.
- The shopkeeper might enter any phone number length or format; validate it and show a message if it is not exactly 4 digits, a dash, then 1 digit (like `0300-1`).
- If a customer's balance is 0, `getBalance` should show a message that this customer has no balance.

## Not included
(What are we NOT building?)
- A login system, online payment gateway, or SMS sending system should not be included.

## Change log
- Version 1: first version
- Version 2: UI restyle only (new `styles.css`, restructured `index.html`). No rule or feature changes; `ui.js`, `logic.js` and the test files are untouched.
