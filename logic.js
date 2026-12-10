// logic.js: the rules only. No page (DOM) and no localStorage in this file.
// Task 1 (R1, R3, R6): createKhata, addCustomer and getBalance.
// Task 2 (R2, R3, R4, R6): addUdhaar.
// Task 3 (R2, R3, R5, R6): addPayment.
// Task 4 (R1, R3, R7 support): getData and restoring savedData.

function createKhata(savedData) {
  // R7 support: start from saved data when it is given, otherwise start empty.
  const state = { customers: [] };

  // A plain copy of one customer, so the saved page and the app never share objects.
  function copyCustomer(customer) {
    return {
      name: customer.name,
      phone: customer.phone,
      limit: customer.limit,
      transactions: (customer.transactions || []).map(entry => ({
        type: entry.type,
        amount: entry.amount,
        date: entry.date
      }))
    };
  }

  if (savedData && Array.isArray(savedData.customers)) {
    state.customers = savedData.customers.map(copyCustomer);
  }

  function findCustomer(phone) {
    for (let i = 0; i < state.customers.length; i++) {
      if (state.customers[i].phone === phone) return state.customers[i];
    }
    return null;
  }

  // Whole rupees only: a positive whole number, or null if the value is not one.
  function wholeRupees(value) {
    const n = Number(value);
    return Number.isInteger(n) && n > 0 ? n : null;
  }

  // R1, R6: store a valid customer, or refuse and change nothing.
  function addCustomer({ name, phone, limit } = {}) {
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanPhone = typeof phone === "string" ? phone.trim() : "";
    const hasLimit = limit !== undefined && limit !== null && String(limit).trim() !== "";

    if (!cleanName || !cleanPhone || !hasLimit) {
      return { ok: false, error: "Name, phone and limit are all required." };
    }
    if (!/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(cleanName)) {
      return { ok: false, error: "Name must be letters only." };
    }
    if (!/^\d{4}-\d$/.test(cleanPhone)) {
      return { ok: false, error: "Phone must be 4 digits, a dash, then 1 digit (like 0300-1)." };
    }

    const cleanLimit = wholeRupees(limit);
    if (cleanLimit === null) {
      return { ok: false, error: "Limit must be a whole number of rupees above 0." };
    }
    if (findCustomer(cleanPhone)) {
      return { ok: false, error: "A customer with this phone number already exists." };
    }

    state.customers.push({ name: cleanName, phone: cleanPhone, limit: cleanLimit, transactions: [] });
    return { ok: true };
  }

  // R3: balance = all udhaar minus all payments. A new customer has balance 0.
  function getBalance(phone) {
    const customer = findCustomer(phone);
    if (!customer) return 0;

    let balance = 0;
    for (let i = 0; i < customer.transactions.length; i++) {
      const entry = customer.transactions[i];
      balance += entry.type === "udhaar" ? entry.amount : -entry.amount;
    }
    return balance;
  }

  // R2, R3, R4, R6: record udhaar, or refuse and change nothing.
  function addUdhaar(phone, amount, date) {
    const customer = findCustomer(phone);
    if (!customer) {
      return { ok: false, error: "No customer has this phone number." };
    }

    const cleanAmount = wholeRupees(amount);
    if (cleanAmount === null) {
      return { ok: false, error: "Udhaar must be a whole number of rupees above 0." };
    }

    // R4: going over the limit is refused; exactly at the limit is allowed.
    if (getBalance(phone) + cleanAmount > customer.limit) {
      return { ok: false, error: "This udhaar would take the balance over the limit of Rs " + customer.limit + "." };
    }

    customer.transactions.push({ type: "udhaar", amount: cleanAmount, date: date });
    return { ok: true };
  }

  // R2, R3, R5, R6: record a payment, or refuse and change nothing.
  function addPayment(phone, amount, date) {
    const customer = findCustomer(phone);
    if (!customer) {
      return { ok: false, error: "No customer has this phone number." };
    }

    const cleanAmount = wholeRupees(amount);
    if (cleanAmount === null) {
      return { ok: false, error: "Payment must be a whole number of rupees above 0." };
    }

    // R5: a payment cannot be more than what the customer owes.
    const balance = getBalance(phone);
    if (cleanAmount > balance) {
      return { ok: false, error: "Payment cannot be more than the balance of Rs " + balance + "." };
    }

    customer.transactions.push({ type: "payment", amount: cleanAmount, date: date });
    return { ok: true };
  }

  // R7: a plain, JSON-safe copy of everything that must be saved.
  function getData() {
    return { customers: state.customers.map(copyCustomer) };
  }

  return { addCustomer, addUdhaar, addPayment, getBalance, getData };
}
